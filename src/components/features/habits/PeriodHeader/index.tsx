import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@components/ui/AppText";
import { Button } from "@components/ui/Button";
import { useThemeContext } from "@contexts/ThemeContext";
import { formatMonthTitle, formatRange } from "@helpers/date";

interface PeriodHeaderProps {
  month: Date;
  days: Date[];
  layout: "week" | "month" | "print";
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function PeriodHeader({
  month,
  days,
  layout,
  onPrevious,
  onNext,
  onToday,
}: PeriodHeaderProps) {
  const { colors } = useThemeContext();
  const isWeekly = layout === "week";

  return (
    <View style={[styles.header, !isWeekly && styles.wide, { borderColor: colors.rule }]}>
      <AppText accessibilityRole="header" style={isWeekly ? styles.compactTitle : styles.title}>
        {formatMonthTitle(month)}
      </AppText>
      {layout === "print" ? null : (
        <View style={styles.navigation}>
          {isWeekly ? (
            <AppText color="muted" style={styles.range}>
              {formatRange(days)}
            </AppText>
          ) : null}
          <Button
            title="‹"
            accessibilityLabel={isWeekly ? "Semana anterior" : "Mês anterior"}
            onPress={onPrevious}
          />
          <Button title="Hoje" onPress={onToday} />
          <Button
            title="›"
            accessibilityLabel={isWeekly ? "Próxima semana" : "Próximo mês"}
            onPress={onNext}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: 12, borderBottomWidth: 1, gap: 12 },
  wide: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 40 },
  compactTitle: { fontSize: 32 },
  navigation: { flexDirection: "row", alignItems: "center", gap: 6 },
  range: { flex: 1, fontSize: 14 },
});
