import { useWindowDimensions } from "react-native";

/** Abaixo desta largura o mês inteiro não cabe. */
export const MONTH_MIN_WIDTH = 760;

export function useIsCompact(): boolean {
  return useWindowDimensions().width < MONTH_MIN_WIDTH;
}
