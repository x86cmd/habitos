type LogLevel = "info" | "warn" | "error";
type LogAttributes = Record<string, string | number | boolean>;
export type Logger = Record<LogLevel, (message: string, attributes?: LogAttributes) => void>;

export function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

/** Logger com escopo fixo: `[Escopo] mensagem`. */
export function createLogger(scope: string): Logger {
  function write(level: LogLevel) {
    return (message: string, attributes: LogAttributes = {}) =>
      console[level](`[${scope}] ${message}`, attributes);
  }
  return { info: write("info"), warn: write("warn"), error: write("error") };
}
