import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "@components/ui/Button";
import { TextField } from "@components/ui/TextField";

export const MAX_NAME_LENGTH = 60;

export function HabitForm({ onAdd }: { onAdd: (name: string) => void }) {
  const [name, setName] = useState("");

  function handleSubmit() {
    if (!name.trim()) return;
    onAdd(name);
    setName("");
  }

  return (
    <View style={styles.form}>
      <TextField
        accessibilityLabel="Nome do novo hábito"
        placeholder="Novo hábito"
        maxLength={MAX_NAME_LENGTH}
        value={name}
        onChangeText={setName}
        onSubmitEditing={handleSubmit}
        submitBehavior="submit"
        returnKeyType="done"
        style={styles.input}
      />
      <Button title="Adicionar" onPress={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { flexDirection: "row", gap: 8, marginTop: 20, maxWidth: 460 },
  input: { flex: 1, minWidth: 0 },
});
