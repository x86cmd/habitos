import React, { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";
import { useIsPrinting } from "@hooks/useIsPrinting";
import { type Colors, darkColors, lightColors } from "@styles/colors";

interface ThemeContextValue {
  colors: Colors;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useThemeContext must be used within a ThemeProvider");
  return context;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const isPrinting = useIsPrinting();
  // O papel é sempre claro.
  const isDark = scheme === "dark" && !isPrinting;
  const value = useMemo(() => ({ isDark, colors: isDark ? darkColors : lightColors }), [isDark]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
