import { Platform } from "react-native";

export const isPrintSupported = Platform.OS === "web";

let isPrinting = false;
const listeners = new Set<() => void>();

function setPrinting(value: boolean) {
  isPrinting = value;
  listeners.forEach((listener) => listener());
}

const startPrinting = () => setPrinting(true);
const stopPrinting = () => setPrinting(false);

export function getIsPrinting(): boolean {
  return isPrinting;
}

export function subscribeToPrinting(listener: () => void): () => void {
  if (!isPrintSupported) return () => undefined;
  if (listeners.size === 0) {
    window.addEventListener("beforeprint", startPrinting);
    window.addEventListener("afterprint", stopPrinting);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener("beforeprint", startPrinting);
    window.removeEventListener("afterprint", stopPrinting);
  };
}

/** Troca para o layout de impressão e só depois abre a janela, para o React já ter desenhado. */
export function printPage(): void {
  startPrinting();
  setTimeout(() => window.print(), 0);
}
