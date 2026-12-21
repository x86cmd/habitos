import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@components/ui/AppText";
import { useThemeContext } from "@contexts/ThemeContext";
import { formatLongDay, getWeekdayLetter, isWeekend } from "@helpers/date";

interface DayHeaderProps {
  day: Date;
  isToday: boolean;
}

export function DayHeader({ day, isToday }: DayHeaderProps) {
  const { colors } = useThemeContext();
  const dayColor = isWeekend(day) ? "accent" : "text";

  return (
    <View
      accessible
      accessibilityLabel={isToday ? `Hoje, ${formatLongDay(day)}` : formatLongDay(day)}
      style={[styles.day, isToday && { backgroundColor: colors.accent }]}
    >
      <AppText color={isToday ? "onAccent" : "muted"} style={styles.letter}>
        {getWeekdayLetter(day)}
      </AppText>
      <AppText color={isToday ? "onAccent" : dayColor} style={styles.number}>
        {day.getDate()}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  day: { flex: 1, alignItems: "center", paddingVertical: 2, borderRadius: 5 },
  letter: { fontSize: 11 },
  number: { fontSize: 14, fontWeight: "700" },
});
