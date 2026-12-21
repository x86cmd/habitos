import type { Habit, HabitMark, HabitsData } from "@shared-types";
import { getMonthDays, toDayKey } from "@helpers/date";

export const HABIT_MARK = { empty: 0, done: 1, minimum: 2 } as const;

export const MARK_LABELS: Record<HabitMark, string> = {
  0: "não feito",
  1: "feito",
  2: "fiz o mínimo",
};

const NEXT_MARK: Record<HabitMark, HabitMark> = { 0: 1, 1: 2, 2: 0 };

export function createEmptyData(): HabitsData {
  return { version: 1, habits: [], marks: {}, notes: {} };
}

export function createHabit(name: string): Habit {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  return { id, name: name.trim() };
}

export function getMark(data: HabitsData, habitId: string, dayKey: string): HabitMark {
  return data.marks[dayKey]?.[habitId] ?? HABIT_MARK.empty;
}

function omit<T>(record: Record<string, T>, key: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([current]) => current !== key));
}

function setDayMarks(
  marks: HabitsData["marks"],
  dayKey: string,
  dayMarks: Record<string, HabitMark>
): HabitsData["marks"] {
  if (Object.keys(dayMarks).length === 0) return omit(marks, dayKey);
  return { ...marks, [dayKey]: dayMarks };
}

/** Vazio → feito → mínimo → vazio. */
export function cycleMark(data: HabitsData, habitId: string, dayKey: string): HabitsData {
  const next = NEXT_MARK[getMark(data, habitId, dayKey)];
  const day = data.marks[dayKey] ?? {};
  const dayMarks = next === HABIT_MARK.empty ? omit(day, habitId) : { ...day, [habitId]: next };
  return { ...data, marks: setDayMarks(data.marks, dayKey, dayMarks) };
}

/** Dias do mês em que o hábito foi feito, contando os de "fiz o mínimo". */
export function getMonthTotal(data: HabitsData, habitId: string, month: Date): number {
  return getMonthDays(month).filter(
    (day) => getMark(data, habitId, toDayKey(day)) !== HABIT_MARK.empty
  ).length;
}

export function addHabit(data: HabitsData, habit: Habit): HabitsData {
  if (!habit.name) return data;
  return { ...data, habits: [...data.habits, habit] };
}

export function renameHabit(data: HabitsData, habitId: string, name: string): HabitsData {
  const trimmed = name.trim();
  if (!trimmed) return data;
  return {
    ...data,
    habits: data.habits.map((habit) =>
      habit.id === habitId ? { ...habit, name: trimmed } : habit
    ),
  };
}

export function moveHabit(data: HabitsData, habitId: string, offset: number): HabitsData {
  const from = data.habits.findIndex((habit) => habit.id === habitId);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= data.habits.length) return data;
  const habits = data.habits.filter((habit) => habit.id !== habitId);
  habits.splice(to, 0, data.habits[from]);
  return { ...data, habits };
}

/** Remove o hábito e todas as marcas dele. */
export function removeHabit(data: HabitsData, habitId: string): HabitsData {
  return {
    ...data,
    habits: data.habits.filter((habit) => habit.id !== habitId),
    marks: Object.entries(data.marks).reduce<HabitsData["marks"]>(
      (marks, [dayKey, dayMarks]) => setDayMarks(marks, dayKey, omit(dayMarks, habitId)),
      {}
    ),
  };
}

export function setNote(data: HabitsData, monthKey: string, text: string): HabitsData {
  if (!text) return { ...data, notes: omit(data.notes, monthKey) };
  return { ...data, notes: { ...data.notes, [monthKey]: text } };
}
