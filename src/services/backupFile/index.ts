import { Platform } from "react-native";
import type { HabitsData } from "@shared-types";
import { toDayKey } from "@helpers/date";

/** Baixar e abrir arquivos usa APIs do navegador. */
export const isBackupSupported = Platform.OS === "web";

export function downloadBackup(data: HabitsData, today = new Date()): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `habitos-${toDayKey(today)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Abre o seletor de arquivos. Devolve null se a pessoa cancelar. */
export function pickBackup(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.addEventListener("cancel", () => resolve(null));
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      file.text().then(resolve, reject);
    });
    input.click();
  });
}
