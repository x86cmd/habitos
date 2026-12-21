import React from "react";
import { StyleSheet, View } from "react-native";
import type { HabitsData } from "@shared-types";
import { Button } from "@components/ui/Button";
import type { ToastMessage } from "@hooks/useToast";
import { downloadBackup, isBackupSupported, pickBackup } from "@services/backupFile";
import { isPrintSupported, printPage } from "@services/printMode";
import { createLogger, toErrorMessage } from "@utils/logger";
import { parseBackup } from "@utils/parseBackup";

const log = createLogger("BackupActions");

interface BackupActionsProps {
  data: HabitsData;
  onRestore: (data: HabitsData) => void;
  onMessage: (message: ToastMessage) => void;
}

export function BackupActions({ data, onRestore, onMessage }: BackupActionsProps) {
  async function handleOpen() {
    try {
      const text = await pickBackup();
      if (text === null) return;
      onRestore(parseBackup(text));
      onMessage({
        text: "Backup aberto. Ele substituiu os dados deste aparelho.",
        onUndo: () => onRestore(data),
      });
    } catch (error) {
      log.warn("backup rejected", { error: toErrorMessage(error) });
      onMessage({ text: "Este arquivo não é um backup do Hábitos." });
    }
  }

  return (
    <View style={styles.actions}>
      {isPrintSupported ? <Button title="Imprimir" onPress={printPage} /> : null}
      {isBackupSupported ? (
        <>
          <Button title="Salvar backup" onPress={() => downloadBackup(data)} />
          <Button title="Abrir backup" onPress={handleOpen} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", flexWrap: "wrap", flexShrink: 1, gap: 8 },
});
