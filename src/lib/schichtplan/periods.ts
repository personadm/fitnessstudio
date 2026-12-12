/**
 * Öffnungszeiten, Schichtraster und feste Dienste je Zeitraum.
 *
 * Bis Dezember 2026: Mo–Fr 9–22 Uhr, Schichtwechsel 15 Uhr, 20:15-Regel.
 * Ab Januar 2027: Mo–Fr 8–21 Uhr, Schichten 8–15 und 14–21 bzw. 14–20:15 Uhr,
 * feste Kursdienste, Vormittage doppelt besetzt, Fr + Sa frei vor der
 * Sonntagsschicht.
 */

export interface Interval {
  start: number;
  end: number;
}

export interface FixedShift {
  person: string;
  /** 0 = Sonntag … 6 = Samstag */
  weekday: number;
  start: number;
  end: number;
  /** Letzter Tag, an dem der Dienst gilt (z. B. Tinas Sonntagskurs nur im Januar) */
  until?: string;
}

export interface SchedulePeriod {
  /** Gilt ab diesem Tag (einschließlich) */
  from: string;
  label: string;
  weekdayOpen: Interval;
  weekendOpen: Interval;
  /** Ende des Abschlussdienstes */
  closingEnd: number;
  /** Früher Feierabend, wenn abends zwei Personen da sind; null = gibt es nicht */
  earlyEnd: number | null;
  weekdayShifts: readonly Interval[];
  /** Abweichendes Raster an einzelnen Wochentagen (0 = Sonntag … 6 = Samstag) */
  shiftsByWeekday: Readonly<Partial<Record<number, readonly Interval[]>>>;
  /** Zusätzlich erlaubt an STASH-Tagen */
  stashShifts: readonly Interval[];
  fixedShifts: readonly FixedShift[];
  /** Personen, die nur zu ihren festen Diensten im Studio sind */
  fixedOnly: readonly string[];
  /** Wer sonntags arbeitet, hat Freitag und Samstag davor frei */
  hasSundayRest: boolean;
  /** Zeit, in der wochentags mindestens zwei Personen im Studio sind (0 = Sonntag … 6 = Samstag) */
  doubleStaffed: Readonly<Partial<Record<number, Interval>>>;
  /** Angerechnete Stunden pro Urlaubs-, Feier- und Krankheitstag */
  creditHours: number;
}

const UNTIL_2026: SchedulePeriod = {
  from: "2000-01-01",
  label: "bis Dezember 2026",
  weekdayOpen: { start: 9, end: 22 },
  weekendOpen: { start: 10, end: 15 },
  closingEnd: 22,
  earlyEnd: 20.25,
  weekdayShifts: [
    { start: 9, end: 15 },
    { start: 15, end: 22 },
    { start: 15, end: 20.25 },
  ],
  // Dienstags früh bis 16 Uhr wegen des Teammeetings 15–16 Uhr
  shiftsByWeekday: {
    2: [
      { start: 9, end: 16 },
      { start: 15, end: 22 },
      { start: 15, end: 20.25 },
    ],
  },
  stashShifts: [
    { start: 9, end: 16 },
    { start: 14, end: 22 },
    { start: 14, end: 20.25 },
  ],
  fixedShifts: [{ person: "Leon", weekday: 1, start: 15, end: 22 }],
  fixedOnly: ["Leon"],
  hasSundayRest: false,
  doubleStaffed: {},
  creditHours: 5.83,
};

const FROM_2027: SchedulePeriod = {
  from: "2027-01-01",
  label: "ab Januar 2027",
  weekdayOpen: { start: 8, end: 21 },
  weekendOpen: { start: 10, end: 15 },
  closingEnd: 21,
  earlyEnd: 20.25,
  // Spätdienst ab 14 Uhr (eine Stunde Überschneidung mit dem Frühdienst, gegen Unterstunden)
  weekdayShifts: [
    { start: 8, end: 15 },
    { start: 14, end: 21 },
    { start: 14, end: 20.25 },
  ],
  // Donnerstags Schulung 14–16 Uhr: Frühdienst bis 14 (oder 16), wer in der Schulung ist, danach 16–21
  shiftsByWeekday: {
    4: [
      { start: 8, end: 15 },
      { start: 14, end: 21 },
      { start: 14, end: 20.25 },
      { start: 8, end: 14 },
      { start: 8, end: 16 },
      { start: 16, end: 21 },
    ],
  },
  stashShifts: [
    { start: 8, end: 16 },
    { start: 14, end: 21 },
  ],
  fixedShifts: [
    { person: "Samuel", weekday: 1, start: 8, end: 15 },
    { person: "Leon", weekday: 1, start: 14, end: 21 },
    { person: "Lou", weekday: 2, start: 14, end: 21 },
    { person: "Lou", weekday: 3, start: 8, end: 15 },
    { person: "Leon", weekday: 3, start: 14, end: 21 },
    { person: "Lina", weekday: 4, start: 8, end: 15 },
    { person: "Tina", weekday: 4, start: 18, end: 20 },
    { person: "Lou", weekday: 5, start: 8, end: 15 },
    { person: "Tina", weekday: 0, start: 10, end: 11, until: "2027-01-31" },
  ],
  fixedOnly: ["Tina"],
  hasSundayRest: true,
  // Donnerstags ab 14 Uhr sind zwei in der Schulung – doppelt nur bis 14 Uhr
  doubleStaffed: {
    1: { start: 8, end: 15 },
    2: { start: 8, end: 15 },
    3: { start: 8, end: 15 },
    4: { start: 8, end: 14 },
    5: { start: 8, end: 15 },
  },
  creditHours: 7,
};

export const SCHEDULE_PERIODS: readonly SchedulePeriod[] = [UNTIL_2026, FROM_2027];

/** Zeitraum, der an einem Tag gilt (der letzte mit `from` ≤ Datum). */
export function periodFor(date: string, periods: readonly SchedulePeriod[] = SCHEDULE_PERIODS): SchedulePeriod {
  return periods.reduce((current, p) => (p.from <= date ? p : current), periods[0]);
}

/** Feste Dienste, die an einem Tag gelten. */
export function fixedShiftsOn(date: string, weekday: number, periods: readonly SchedulePeriod[] = SCHEDULE_PERIODS): FixedShift[] {
  return periodFor(date, periods).fixedShifts.filter((f) => f.weekday === weekday && (!f.until || date <= f.until));
}
