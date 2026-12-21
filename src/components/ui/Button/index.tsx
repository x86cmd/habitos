import React from "react";
import { Pressable, type StyleProp, StyleSheet, type ViewStyle } from "react-native";
import { AppText } from "@components/ui/AppText";
import { useThemeContext } from "@contexts/ThemeContext";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "outline" | "primary" | "danger";
  accessibilityLabel?: string;
  isDisabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const TEXT_COLORS = { outline: "text", primary: "onAccent", danger: "danger" } as const;

export function Button({
  title,
  onPress,
  variant = "outline",
  accessibilityLabel = title,
  isDisabled = false,
  style,
}: ButtonProps) {
  const { colors } = useThemeContext();
  const isPrimary = variant === "primary";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: isPrimary ? colors.accent : colors.rule },
        isPrimary && { backgroundColor: colors.accent },
        pressed && !isPrimary && { backgroundColor: colors.pressed },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      <AppText color={TEXT_COLORS[variant]}>{title}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 5,
  },
  disabled: { opacity: 0.4 },
});
