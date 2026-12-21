import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { HabitMark } from "@shared-types";
import { useThemeContext } from "@contexts/ThemeContext";

interface MarkBoxProps {
  mark: HabitMark;
  size: number;
}

const MARK_PATHS: Record<HabitMark, string | null> = {
  0: null,
  1: "M4 13l5 6L20 5",
  2: "M5 19L19 5",
};

export function MarkBox({ mark, size }: MarkBoxProps) {
  const { colors } = useThemeContext();
  const path = MARK_PATHS[mark];
  const iconSize = Math.round(size * 0.7);

  return (
    <View
      style={[
        styles.box,
        { width: size, height: size, borderColor: path ? colors.accent : colors.box },
      ]}
    >
      {path ? (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24">
          <Path
            d={path}
            fill="none"
            stroke={colors.accent}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderRadius: 5 },
});
