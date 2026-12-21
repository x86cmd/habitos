import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@components/ui/AppText";
import { TextField } from "@components/ui/TextField";

interface MonthNotesProps {
  value: string;
  onChange: (text: string) => void;
}

export function MonthNotes({ value, onChange }: MonthNotesProps) {
  return (
    <View style={styles.container}>
      <AppText color="muted" style={styles.label}>
        Notas do mês
      </AppText>
      <TextField
        accessibilityLabel="Notas do mês"
        variant="line"
        multiline
        numberOfLines={2}
        value={value}
        onChangeText={onChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 20 },
  label: { fontSize: 13 },
});
