import { useCallback, useMemo, useState } from "react";
import { addDays, addMonths, getMonthDays, getWeekDays } from "@helpers/date";

interface Period {
  cursor: Date;
  days: Date[];
  goToPrevious: () => void;
  goToNext: () => void;
  goToToday: () => void;
}

/** Período visível: uma semana ou um mês inteiro. Sem navegação, acompanha o dia atual. */
export function usePeriod(isWeekly: boolean, today: Date): Period {
  const [selected, setSelected] = useState<Date | null>(null);
  const cursor = selected ?? today;

  const move = useCallback(
    (direction: number) =>
      setSelected((current) => {
        const from = current ?? today;
        return isWeekly ? addDays(from, direction * 7) : addMonths(from, direction);
      }),
    [isWeekly, today]
  );

  return {
    cursor,
    days: useMemo(
      () => (isWeekly ? getWeekDays(cursor) : getMonthDays(cursor)),
      [isWeekly, cursor]
    ),
    goToPrevious: useCallback(() => move(-1), [move]),
    goToNext: useCallback(() => move(1), [move]),
    goToToday: useCallback(() => setSelected(null), []),
  };
}
