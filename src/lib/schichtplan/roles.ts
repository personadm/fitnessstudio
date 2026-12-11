/**
 * Rollen mit Wechseldatum (z. B. Leon bis Dezember 2026 „Montagsdienst“, ab
 * Januar 2027 „Stammteam“). Ohne Abhängigkeiten, damit auch Client-Komponenten
 * die Funktion nutzen können, ohne die Plandaten mitzuladen.
 */

export interface RoleHistory {
  /** Rolle vor dem ersten Wechsel */
  role: string;
  /** Aufsteigend nach Datum sortiert */
  roleChanges: readonly { from: string; role: string }[];
}

/** Rolle einer Person an einem Tag (letzter Rollenwechsel bis einschließlich Datum). */
export function roleOn(person: RoleHistory, date: string): string {
  return person.roleChanges.reduce((role, change) => (change.from <= date ? change.role : role), person.role);
}
