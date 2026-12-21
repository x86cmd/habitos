import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import type { HabitsData } from "@shared-types";
import { loadHabits, saveHabits, subscribeToExternalChanges } from "@services/habitsStorage";
import * as habits from "@utils/habits";
import { createLogger, toErrorMessage } from "@utils/logger";

const log = createLogger("HabitsContext");

type HabitsUpdate = (data: HabitsData) => HabitsData;

interface HabitsContextValue {
  data: HabitsData;
  isLoading: boolean;
  hasStorageError: boolean;
  addHabit: (name: string) => void;
  renameHabit: (habitId: string, name: string) => void;
  moveHabit: (habitId: string, offset: number) => void;
  removeHabit: (habitId: string) => void;
  cycleMark: (habitId: string, dayKey: string) => void;
  setNote: (monthKey: string, text: string) => void;
  replaceData: (data: HabitsData) => void;
}

const HabitsContext = createContext<HabitsContextValue | undefined>(undefined);

export function useHabits(): HabitsContextValue {
  const context = useContext(HabitsContext);
  if (!context) throw new Error("useHabits must be used within a HabitsProvider");
  return context;
}

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [data, update] = useReducer(
    (current: HabitsData, apply: HabitsUpdate) => apply(current),
    undefined,
    habits.createEmptyData
  );
  const [isLoading, setIsLoading] = useState(true);
  const [hasStorageError, setHasStorageError] = useState(false);
  // Última versão igual à do armazenamento: evita regravar o que acabou de ser lido.
  const storedData = useRef(data);

  useEffect(() => {
    let isActive = true;

    async function load() {
      try {
        const loaded = await loadHabits();
        if (!isActive) return;
        storedData.current = loaded;
        update(() => loaded);
      } catch (error) {
        log.error("load failed", { error: toErrorMessage(error) });
        if (isActive) setHasStorageError(true);
      }
      if (isActive) setIsLoading(false);
    }

    void load();
    const unsubscribe = subscribeToExternalChanges(() => void load());
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (storedData.current === data) return;
    storedData.current = data;
    saveHabits(data).then(
      () => setHasStorageError(false),
      (error: unknown) => {
        log.error("save failed", { error: toErrorMessage(error) });
        setHasStorageError(true);
      }
    );
  }, [data]);

  const actions = useMemo(
    () => ({
      addHabit: (name: string) => {
        const habit = habits.createHabit(name);
        update((current) => habits.addHabit(current, habit));
      },
      renameHabit: (habitId: string, name: string) =>
        update((current) => habits.renameHabit(current, habitId, name)),
      moveHabit: (habitId: string, offset: number) =>
        update((current) => habits.moveHabit(current, habitId, offset)),
      removeHabit: (habitId: string) => update((current) => habits.removeHabit(current, habitId)),
      cycleMark: (habitId: string, dayKey: string) =>
        update((current) => habits.cycleMark(current, habitId, dayKey)),
      setNote: (monthKey: string, text: string) =>
        update((current) => habits.setNote(current, monthKey, text)),
      replaceData: (next: HabitsData) => update(() => next),
    }),
    []
  );

  const value = useMemo(
    () => ({ data, isLoading, hasStorageError, ...actions }),
    [data, isLoading, hasStorageError, actions]
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}
