import type { HabitsData } from "@shared-types";

/** Dois hábitos, com marcas em janeiro e fevereiro de 2027. */
export function buildHabitsData(overrides: Partial<HabitsData> = {}): HabitsData {
  return {
    version: 1,
    habits: [
      { id: "read", name: "Ler" },
      { id: "run", name: "Correr" },
    ],
    marks: {
      "2027-01-01": { read: 1, run: 2 },
      "2027-01-02": { read: 1 },
      "2027-02-01": { read: 1 },
    },
    notes: { "2027-01": "Começo do ano" },
    ...overrides,
  };
}
