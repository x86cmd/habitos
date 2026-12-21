import { Platform } from "react-native";

/** Simula o necessário do navegador; os testes rodam sem DOM. Devolve a função que desfaz. */
export function mockWeb(globals: Record<string, unknown>): () => void {
  const originalOS = Platform.OS;
  const originals = Object.keys(globals).map(
    (key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const
  );
  Platform.OS = "web" as typeof Platform.OS;
  for (const [key, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
  return () => {
    Platform.OS = originalOS;
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  };
}

/** Alvo de eventos mínimo, com `emit` para o teste disparar. */
export function createEventTarget() {
  const listeners = new Map<string, Set<(event: unknown) => void>>();
  return {
    addEventListener: (type: string, listener: (event: unknown) => void) => {
      listeners.set(type, (listeners.get(type) ?? new Set()).add(listener));
    },
    removeEventListener: (type: string, listener: (event: unknown) => void) => {
      listeners.get(type)?.delete(listener);
    },
    emit: (type: string, event: unknown = {}) =>
      listeners.get(type)?.forEach((listener) => listener(event)),
  };
}
