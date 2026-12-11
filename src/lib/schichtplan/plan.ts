import { z } from "zod";
import rawPlan from "./plan-data.json";

/**
 * Schichtplan-Daten für die versteckte Team-Seite (/team/[code]).
 *
 * Quelle: Übergabe-Export vom 26.10.2026 (Studio-Daten.json), reduziert auf
 * Schichten und Termine. Löhne, Stundenkonten und Kosten sind bewusst NICHT
 * enthalten — das Repo ist öffentlich und die Team-Seite hat kein Login.
 *
 * `start`/`end` sind Dezimalstunden (20.25 = 20:15 Uhr). `hours` ist die
 * angerechnete Stundenzahl und kann bei Abwesenheiten vom Intervall abweichen.
 */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const hour = z.number().min(0).max(24);

/**
 * Studio = Dienst auf der Fläche. Alles andere ist angerechnete Zeit außerhalb
 * der Fläche: Schulung (z. B. donnerstags 14–16 Uhr) und Teammeeting (für alle,
 * die zur Meeting-Zeit nicht ohnehin im Dienst sind) zählen als Einsatztag.
 */
export const SHIFT_KINDS = [
  "Studio",
  "Urlaub",
  "Schule",
  "Ahaus",
  "Five-Schulung",
  "Schulung",
  "Teammeeting",
  "Feiertag",
] as const;
export const EVENT_CATEGORIES = ["kurs", "meeting", "stash", "hinweis"] as const;

/** Nur angerechnete Zeit an Feier- und Schließtagen — zählt nicht als Einsatztag. */
const CREDIT_ONLY_KINDS: ReadonlySet<string> = new Set(["Feiertag"]);

const closureSchema = z.object({
  date: isoDate,
  /** z. B. „Heiligabend“ */
  label: z.string().min(1),
});

const personSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  inactiveFrom: isoDate.nullable(),
  /** Zeiträume, in denen die Person nicht in diesem Studio eingesetzt ist */
  unavailable: z.array(z.object({ from: isoDate, to: isoDate, reason: z.string().min(1) })).default([]),
  /** Rollenwechsel, z. B. Leon ab 01.01.2027 im Stammteam; `role` ist die Rolle davor */
  roleChanges: z.array(z.object({ from: isoDate, role: z.string().min(1) })).default([]),
});

const shiftSchema = z
  .object({
    id: z.string().min(1),
    date: isoDate,
    person: z.string().min(1),
    kind: z.enum(SHIFT_KINDS),
    start: hour,
    end: hour,
    hours: z.number().min(0),
  })
  .refine((s) => s.end > s.start, { message: "Schicht endet vor ihrem Beginn" });

const eventSchema = z
  .object({
    id: z.string().min(1),
    date: isoDate,
    category: z.enum(EVENT_CATEGORIES),
    title: z.string().min(1),
    /** Kurzlabel für schmale Spalten */
    short: z.string().optional(),
    people: z.array(z.string().min(1)),
    start: hour,
    end: hour,
    warning: z.string().optional(),
  })
  .refine((e) => e.end > e.start, { message: "Termin endet vor seinem Beginn" });

const planSchema = z.object({
  source: z.object({ exportDate: isoDate, label: z.string(), note: z.string() }),
  people: z.array(personSchema).min(1),
  shifts: z.array(shiftSchema),
  events: z.array(eventSchema),
  /** Tage, an denen das Studio ganz geschlossen ist */
  closures: z.array(closureSchema).default([]),
});

export type TeamPlan = z.infer<typeof planSchema>;
export type Person = z.infer<typeof personSchema>;
export type Shift = z.infer<typeof shiftSchema>;
export type PlanEvent = z.infer<typeof eventSchema>;
export type Closure = z.infer<typeof closureSchema>;
export type ShiftKind = (typeof SHIFT_KINDS)[number];
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

/** Einsatztag = jeder Eintrag außer reiner Gutschrift (Feiertag/Schließtag). */
export function countsAsWorkday(shift: Pick<Shift, "kind">): boolean {
  return !CREDIT_ONLY_KINDS.has(shift.kind);
}

let cached: TeamPlan | null = null;

/** Lädt und validiert den Planstand einmal pro Serverprozess. */
export function loadTeamPlan(): TeamPlan {
  if (cached) return cached;
  const plan = planSchema.parse(rawPlan);
  const known = new Set(plan.people.map((p) => p.name));
  const unknown = [
    ...plan.shifts.map((s) => s.person),
    ...plan.events.flatMap((e) => e.people),
  ].filter((name) => !known.has(name));
  if (unknown.length > 0) {
    throw new Error(`Schichtplan enthält unbekannte Personen: ${[...new Set(unknown)].join(", ")}`);
  }
  cached = plan;
  return plan;
}
