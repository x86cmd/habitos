import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { Habit, HabitsData } from "@shared-types";
import { HabitCell } from "@components/features/habits/HabitCell";
import { AppText } from "@components/ui/AppText";
import { useThemeContext } from "@contexts/ThemeContext";
import { formatShortMonth, getMonthDays, toDayKey } from "@helpers/date";
import { getMark, getMonthTotal } from "@utils/habits";
import { DayHeader } from "./DayHeader";

/** A folha do mês tem duas faixas: 1 a 16 e 17 em diante. */
const DAYS_PER_ROW = 16;

interface HabitGridProps {
  data: HabitsData;
  days: Date[];
  /** Mês do total. Uma semana pode misturar dois meses. */
  month: Date;
  today: Date;
  layout: "week" | "month" | "print";
  onToggle: (habitId: string, dayKey: string) => void;
  onEdit: (habit: Habit) => void;
}

const SIZES = {
  week: { box: 40, cell: 48 },
  month: { box: 32, cell: 40 },
  print: { box: 24, cell: 28 },
};

export function HabitGrid({ layout, days, ...rest }: HabitGridProps) {
  if (layout === "week") return <WeekGrid layout={layout} days={days} {...rest} />;
  return (
    <>
      <MonthRow layout={layout} days={days.slice(0, DAYS_PER_ROW)} {...rest} />
      <MonthRow layout={layout} days={days.slice(DAYS_PER_ROW)} hasTotal {...rest} />
    </>
  );
}

function WeekGrid({ data, month, onEdit, ...rest }: HabitGridProps) {
  const { colors } = useThemeContext();
  const dayCount = getMonthDays(month).length;
  return (
    <View style={styles.weekBlock}>
      <View style={[styles.line, styles.header, { borderColor: colors.rule }]}>
        <DayHeaders {...rest} />
      </View>
      {data.habits.map((habit) => (
        <View key={habit.id} style={styles.weekHabit}>
          <View style={styles.weekTitle}>
            <HabitName habit={habit} onEdit={onEdit} minHeight={44} />
            <AppText color="muted" style={styles.weekTotal}>
              {`${formatShortMonth(month)} ${getMonthTotal(data, habit.id, month)}/${dayCount}`}
            </AppText>
          </View>
          <View style={styles.line}>
            <Cells habit={habit} data={data} {...rest} />
          </View>
        </View>
      ))}
    </View>
  );
}

function MonthRow({
  data,
  month,
  onEdit,
  hasTotal = false,
  ...rest
}: HabitGridProps & { hasTotal?: boolean }) {
  const { colors } = useThemeContext();
  const fillers = DAYS_PER_ROW - rest.days.length;
  return (
    <View style={rest.layout === "print" ? styles.printBlock : styles.monthBlock}>
      <View style={[styles.line, styles.header, { borderColor: colors.rule }]}>
        <View style={styles.nameColumn} />
        <DayHeaders {...rest} />
        <View style={{ flex: fillers }} />
        <AppText color="muted" style={[styles.totalColumn, styles.totalHeader]}>
          {hasTotal ? "Total" : ""}
        </AppText>
      </View>
      {data.habits.map((habit) => (
        <View key={habit.id} style={styles.line}>
          <View style={styles.nameColumn}>
            <HabitName habit={habit} onEdit={onEdit} minHeight={SIZES[rest.layout].cell} />
          </View>
          <Cells habit={habit} data={data} {...rest} />
          <View style={{ flex: fillers }} />
          <AppText style={styles.totalColumn}>
            {hasTotal ? getMonthTotal(data, habit.id, month) : ""}
          </AppText>
        </View>
      ))}
    </View>
  );
}

function DayHeaders({ days, today, layout }: Pick<HabitGridProps, "days" | "today" | "layout">) {
  const todayKey = toDayKey(today);
  return days.map((day) => {
    const dayKey = toDayKey(day);
    return <DayHeader key={dayKey} day={day} isToday={layout !== "print" && dayKey === todayKey} />;
  });
}

function Cells({
  habit,
  data,
  days,
  layout,
  onToggle,
}: Pick<HabitGridProps, "data" | "days" | "layout" | "onToggle"> & { habit: Habit }) {
  return days.map((day) => {
    const dayKey = toDayKey(day);
    return (
      <HabitCell
        key={dayKey}
        habit={habit}
        day={day}
        mark={getMark(data, habit.id, dayKey)}
        boxSize={SIZES[layout].box}
        height={SIZES[layout].cell}
        onPress={onToggle}
      />
    );
  });
}

function HabitName({
  habit,
  onEdit,
  minHeight,
}: Pick<HabitGridProps, "onEdit"> & { habit: Habit; minHeight: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Editar ${habit.name}`}
      onPress={() => onEdit(habit)}
      style={[styles.name, { minHeight }]}
    >
      <AppText style={styles.nameText}>{habit.name}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center" },
  header: { paddingBottom: 4, marginBottom: 3, borderBottomWidth: 1 },
  monthBlock: { marginTop: 24 },
  printBlock: { marginTop: 12 },
  weekBlock: { marginTop: 14 },
  weekHabit: { paddingBottom: 6 },
  weekTitle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  weekTotal: { fontSize: 14, marginLeft: 12 },
  nameColumn: { width: 190, paddingRight: 8 },
  name: { flexShrink: 1, justifyContent: "center" },
  nameText: { fontSize: 15 },
  totalColumn: { width: 44, textAlign: "right" },
  totalHeader: { fontSize: 12, alignSelf: "flex-end" },
});
