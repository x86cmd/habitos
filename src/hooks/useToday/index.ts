import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { toDayKey } from "@helpers/date";

/** Dia atual, atualizado quando o app volta para a frente depois da meia-noite. */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (status) => {
      if (status !== "active") return;
      const now = new Date();
      setToday((current) => (toDayKey(current) === toDayKey(now) ? current : now));
    });
    return () => subscription.remove();
  }, []);

  return today;
}
