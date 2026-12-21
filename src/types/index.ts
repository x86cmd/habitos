/** 0 = não feito, 1 = feito, 2 = fiz o mínimo. */
export type HabitMark = 0 | 1 | 2;

export interface Habit {
  id: string;
  name: string;
}

export interface HabitsData {
  version: 1;
  habits: Habit[];
  /** Dia (AAAA-MM-DD) → id do hábito → marca. */
  marks: Record<string, Record<string, HabitMark>>;
  /** Mês (AAAA-MM) → texto. */
  notes: Record<string, string>;
}
