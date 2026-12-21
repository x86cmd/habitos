import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@components/ui/AppText";
import { Button } from "@components/ui/Button";

export const SUGGESTIONS = [
  "Me mexer por 30 minutos",
  "Ler 10 páginas",
  "Na cama até as 23h",
  "Sem celular na primeira hora",
  "Escrever 3 linhas no diário",
];

export function EmptyState({ onAdd }: { onAdd: (name: string) => void }) {
  return (
    <View style={styles.container}>
      <AppText accessibilityRole="header" style={styles.title}>
        Que hábito você quer acompanhar?
      </AppText>
      <AppText color="muted">Escreva o seu abaixo ou toque numa sugestão.</AppText>
      <View style={styles.suggestions}>
        {SUGGESTIONS.map((name) => (
          <Button key={name} title={name} onPress={() => onAdd(name)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 32, gap: 6 },
  title: { fontSize: 20, fontWeight: "600" },
  suggestions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
});
