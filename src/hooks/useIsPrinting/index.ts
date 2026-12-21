import { useSyncExternalStore } from "react";
import { getIsPrinting, subscribeToPrinting } from "@services/printMode";

export function useIsPrinting(): boolean {
  return useSyncExternalStore(subscribeToPrinting, getIsPrinting, getIsPrinting);
}
