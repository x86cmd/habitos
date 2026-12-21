import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import type { HabitsData } from "@shared-types";
import { createEmptyData } from "@utils/habits";
import { createLogger, toErrorMessage } from "@utils/logger";
import { parseBackup } from "@utils/parseBackup";

/** Mesma chave da versão 1: na web o AsyncStorage usa o localStorage, então os dados continuam. */
export const STORAGE_KEY = "habitos";
export const CORRUPTED_KEY = `${STORAGE_KEY}-corrompido`;

const log = createLogger("habitsStorage");

export async function loadHabits(): Promise<HabitsData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return createEmptyData();
  try {
    return parseBackup(raw);
  } catch (error) {
    log.error("stored data is invalid, keeping a copy", { error: toErrorMessage(error) });
    await AsyncStorage.setItem(CORRUPTED_KEY, raw);
    return createEmptyData();
  }
}

export async function saveHabits(data: HabitsData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/** Avisa quando outra aba do navegador altera os dados. */
export function subscribeToExternalChanges(onChange: () => void): () => void {
  if (Platform.OS !== "web") return () => undefined;
  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY) onChange();
  }
  window.addEventListener("storage", handleStorage);
  return () => window.removeEventListener("storage", handleStorage);
}
