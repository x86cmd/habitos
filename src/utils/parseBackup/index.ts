import type { Habit, HabitMark, HabitsData } from "@shared-types";
import { createEmptyData } from "@utils/habits";

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_KEY = /^\d{4}-\d{2}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFilledMark(value: unknown): value is HabitMark {
  return value === 1 || value === 2;
}

function parseHabits(values: unknown[]): Habit[] {
  const habits = new Map<string, Habit>();
  for (const value of values) {
    if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string")
      continue;
    const name = value.name.trim();
    if (!name || habits.has(value.id)) continue;
    habits.set(value.id, { id: value.id, name });
  }
  return [...habits.values()];
}

function parseMarks(value: unknown, habits: Habit[]): HabitsData["marks"] {
  if (!isRecord(value)) return {};
  const ids = new Set(habits.map((habit) => habit.id));
  const marks: HabitsData["marks"] = {};
  for (const [dayKey, dayMarks] of Object.entries(value)) {
    if (!DAY_KEY.test(dayKey) || !isRecord(dayMarks)) continue;
    const valid: Record<string, HabitMark> = {};
    for (const [id, mark] of Object.entries(dayMarks)) {
      if (ids.has(id) && isFilledMark(mark)) valid[id] = mark;
    }
    if (Object.keys(valid).length > 0) marks[dayKey] = valid;
  }
  return marks;
}

function parseNotes(value: unknown): HabitsData["notes"] {
  if (!isRecord(value)) return {};
  const notes: HabitsData["notes"] = {};
  for (const [monthKey, note] of Object.entries(value)) {
    if (MONTH_KEY.test(monthKey) && typeof note === "string") notes[monthKey] = note;
  }
  return notes;
}

/** Lê um backup descartando o que for inválido. Lança erro se não for um backup do app. */
export function parseBackup(text: string): HabitsData {
  const value: unknown = JSON.parse(text);
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.habits)) {
    throw new Error("Unknown backup format");
  }
  const habits = parseHabits(value.habits);
  return {
    ...createEmptyData(),
    habits,
    marks: parseMarks(value.marks, habits),
    notes: parseNotes(value.notes),
  };
}
