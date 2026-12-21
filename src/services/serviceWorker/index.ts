import { Platform } from "react-native";
import { createLogger, toErrorMessage } from "@utils/logger";

const log = createLogger("serviceWorker");

/** Permite abrir o app sem internet. Só na web publicada. */
export async function registerServiceWorker(isDevelopment = __DEV__): Promise<void> {
  if (Platform.OS !== "web" || isDevelopment || !("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("sw.js");
    await navigator.storage?.persist?.();
  } catch (error) {
    log.warn("registration failed, offline mode unavailable", { error: toErrorMessage(error) });
  }
}
