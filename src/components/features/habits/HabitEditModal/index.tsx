import React, { useState } from "react";
import { Modal, StyleSheet, View } from "react-native";
import type { Habit } from "@shared-types";
import { MAX_NAME_LENGTH } from "@components/features/habits/HabitForm";
import { AppText } from "@components/ui/AppText";
import { Button } from "@components/ui/Button";
import { TextField } from "@components/ui/TextField";
import { useThemeContext } from "@contexts/ThemeContext";

interface HabitEditModalProps {
  habit: Habit;
  isFirst: boolean;
  isLast: boolean;
  onSave: (name: string) => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
  onClose: () => void;
}

export function HabitEditModal({
  habit,
  isFirst,
  isLast,
  onSave,
  onMove,
  onRemove,
  onClose,
}: HabitEditModalProps) {
  const { colors } = useThemeContext();
  const [name, setName] = useState(habit.name);
  const isValid = name.trim().length > 0;

  function handleSave() {
    if (isValid) onSave(name);
  }

  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          accessibilityViewIsModal
          style={[styles.dialog, { backgroundColor: colors.background, borderColor: colors.rule }]}
        >
          <AppText accessibilityRole="header" style={styles.title}>
            Editar hábito
          </AppText>
          <TextField
            accessibilityLabel="Nome do hábito"
            autoFocus
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChangeText={setName}
            onSubmitEditing={handleSave}
          />
          <View style={styles.row}>
            <Button title="Subir" isDisabled={isFirst} onPress={() => onMove(-1)} />
            <Button title="Descer" isDisabled={isLast} onPress={() => onMove(1)} />
            <Button title="Excluir" variant="danger" onPress={onRemove} style={styles.remove} />
          </View>
          <View style={[styles.row, styles.end]}>
            <Button title="Cancelar" onPress={onClose} />
            <Button title="Salvar" variant="primary" isDisabled={!isValid} onPress={handleSave} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  dialog: { width: "100%", maxWidth: 420, padding: 20, borderWidth: 1, borderRadius: 8 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 12 },
  row: { flexDirection: "row", gap: 8, marginTop: 14 },
  end: { justifyContent: "flex-end", marginTop: 24 },
  remove: { marginLeft: "auto" },
});
