import { useCallback, useEffect, useState } from "react";

export const TOAST_DURATION_MS = 8000;

export interface ToastMessage {
  text: string;
  onUndo?: () => void;
}

/** Uma mensagem por vez, que some sozinha. */
export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hideToast, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, hideToast]);

  return { toast, showToast: setToast, hideToast };
}
