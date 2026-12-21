import React from "react";
import { Platform, StyleSheet, TextInput, type TextInputProps } from "react-native";
import { useThemeContext } from "@contexts/ThemeContext";

interface TextFieldProps extends TextInputProps {
  accessibilityLabel: string;
  variant?: "box" | "line";
}

export function TextField({ variant = "box", style, ...rest }: TextFieldProps) {
  const { colors } = useThemeContext();
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      {...rest}
      style={[
        styles.input,
        variant === "box" ? styles.box : styles.line,
        { color: colors.text, borderColor: colors.rule },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    fontSize: 16,
    fontFamily: Platform.select({ web: '"Helvetica Neue", Helvetica, Arial, sans-serif' }),
  },
  box: { minHeight: 44, paddingHorizontal: 10, borderWidth: 1, borderRadius: 5 },
  line: { paddingVertical: 4, borderBottomWidth: 1 },
});
