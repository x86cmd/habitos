import React from "react";
import { StyleSheet, View } from "react-native";
import type { HabitMark } from "@shared-types";
import { MarkBox } from "@components/features/habits/MarkBox";
import { AppText } from "@components/ui/AppText";

const LEGEND: { mark: HabitMark; label: string }[] = [
  { mark: 1, label: "Feito" },
  { mark: 2, label: "Fiz o mínimo" },
  { mark: 0, label: "Não fiz" },
];

export function MarkLegend() {
  return (
    <View style={styles.legend}>
      {LEGEND.map(({ mark, label }) => (
        <View key={mark} style={styles.item}>
          <MarkBox mark={mark} size={20} />
          <AppText style={styles.label}>{label}</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  item: { flexDirection: "row", alignItems: "center", gap: 6 },
  label: { fontSize: 14 },
});
