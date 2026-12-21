import React from "react";
import { Platform, StyleSheet, Text, type TextProps } from "react-native";
import { useThemeContext } from "@contexts/ThemeContext";
import type { Colors } from "@styles/colors";

interface AppTextProps extends TextProps {
  color?: keyof Colors;
}

export function AppText({ color = "text", style, ...rest }: AppTextProps) {
  const { colors } = useThemeContext();
  return <Text {...rest} style={[styles.text, { color: colors[color] }, style]} />;
}

const styles = StyleSheet.create({
  text: {
    fontSize: 16,
    fontFamily: Platform.select({ web: '"Helvetica Neue", Helvetica, Arial, sans-serif' }),
  },
});
