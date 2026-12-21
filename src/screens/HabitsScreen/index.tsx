import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import type { Habit } from "@shared-types";
import { BackupActions } from "@components/features/habits/BackupActions";
import { EmptyState } from "@components/features/habits/EmptyState";
import { HabitEditModal } from "@components/features/habits/HabitEditModal";
import { HabitForm } from "@components/features/habits/HabitForm";
import { HabitGrid } from "@components/features/habits/HabitGrid";
import { MarkLegend } from "@components/features/habits/MarkLegend";
import { MonthNotes } from "@components/features/habits/MonthNotes";
import { PeriodHeader } from "@components/features/habits/PeriodHeader";
import { AppText } from "@components/ui/AppText";
import { Page } from "@components/ui/Page";
import { Toast } from "@components/ui/Toast";
import { useHabits } from "@contexts/HabitsContext";
import { toMonthKey } from "@helpers/date";
import { useIsCompact } from "@hooks/useIsCompact";
import { useIsPrinting } from "@hooks/useIsPrinting";
import { usePeriod } from "@hooks/usePeriod";
import { useToast } from "@hooks/useToast";
import { useToday } from "@hooks/useToday";

export function HabitsScreen() {
  const { data, isLoading, hasStorageError, ...actions } = useHabits();
  const isCompact = useIsCompact();
  const isPrinting = useIsPrinting();
  const today = useToday();
  const isWeekly = isCompact && !isPrinting;
  const layout = isPrinting ? "print" : isWeekly ? "week" : "month";
  const { cursor, days, goToPrevious, goToNext, goToToday } = usePeriod(isWeekly, today);
  const { toast, showToast, hideToast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);

  if (isLoading) return null;

  const monthKey = toMonthKey(cursor);
  const editingIndex = data.habits.findIndex((habit) => habit.id === editingId);
  const editingHabit: Habit | undefined = data.habits[editingIndex];
  const hasHabits = data.habits.length > 0;
  const closeEditor = () => setEditingId(null);

  function handleSave(habit: Habit, name: string) {
    actions.renameHabit(habit.id, name);
    closeEditor();
  }

  function handleRemove(habit: Habit) {
    actions.removeHabit(habit.id);
    closeEditor();
    showToast({
      text: `"${habit.name}" excluído com o histórico.`,
      onUndo: () => actions.replaceData(data),
    });
  }

  return (
    <>
      <Page isCompact={isWeekly}>
        <PeriodHeader
          month={cursor}
          days={days}
          layout={layout}
          onPrevious={goToPrevious}
          onNext={goToNext}
          onToday={goToToday}
        />
        {hasStorageError ? (
          <AppText accessibilityRole="alert" color="danger" style={styles.error}>
            Não foi possível salvar neste aparelho. Suas marcações podem se perder.
          </AppText>
        ) : null}
        {hasHabits ? (
          <HabitGrid
            data={data}
            days={days}
            month={cursor}
            today={today}
            layout={layout}
            onToggle={actions.cycleMark}
            onEdit={(habit) => setEditingId(habit.id)}
          />
        ) : (
          <EmptyState onAdd={actions.addHabit} />
        )}
        {isPrinting ? null : <HabitForm onAdd={actions.addHabit} />}
        <MonthNotes
          value={data.notes[monthKey] ?? ""}
          onChange={(text) => actions.setNote(monthKey, text)}
        />
        <View style={styles.footer}>
          <MarkLegend />
          {isPrinting ? null : (
            <BackupActions data={data} onRestore={actions.replaceData} onMessage={showToast} />
          )}
        </View>
      </Page>
      {editingHabit ? (
        <HabitEditModal
          key={editingHabit.id}
          habit={editingHabit}
          isFirst={editingIndex === 0}
          isLast={editingIndex === data.habits.length - 1}
          onSave={(name) => handleSave(editingHabit, name)}
          onMove={(offset) => actions.moveHabit(editingHabit.id, offset)}
          onRemove={() => handleRemove(editingHabit)}
          onClose={closeEditor}
        />
      ) : null}
      {isPrinting ? null : <Toast toast={toast} onHide={hideToast} />}
    </>
  );
}

const styles = StyleSheet.create({
  error: { marginTop: 14 },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    marginTop: 20,
  },
});
