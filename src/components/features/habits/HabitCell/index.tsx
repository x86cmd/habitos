import React, { memo } from "react";
import { Pressable, StyleSheet } from "react-native";
import type { Habit, HabitMark } from "@shared-types";
import { MarkBox } from "@components/features/habits/MarkBox";
import { formatLongDay, toDayKey } from "@helpers/date";
import { MARK_LABELS } from "@utils/habits";

interface HabitCellProps {
  habit: Habit;
  day: Date;
  mark: HabitMark;
  boxSize: number;
  height: number;
  onPress: (habitId: string, dayKey: string) => void;
}

export const HabitCell = memo(function HabitCell({
  habit,
  day,
  mark,
  boxSize,
  height,
  onPress,
}: HabitCellProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${habit.name}, ${formatLongDay(day)}: ${MARK_LABELS[mark]}`}
      onPress={() => onPress(habit.id, toDayKey(day))}
      style={[styles.cell, { height }]}
    >
      <MarkBox mark={mark} size={boxSize} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  cell: { flex: 1, alignItems: "center", justifyContent: "center" },
});
