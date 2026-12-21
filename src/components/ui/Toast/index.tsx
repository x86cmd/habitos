import React from "react";
import { Platform, Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { AppText } from "@components/ui/AppText";
import { useThemeContext } from "@contexts/ThemeContext";
import type { ToastMessage } from "@hooks/useToast";

interface ToastProps {
  toast: ToastMessage | null;
  onHide: () => void;
}

export function Toast({ toast, onHide }: ToastProps) {
  const { colors } = useThemeContext();
  if (!toast) return null;
  const { text, onUndo } = toast;

  function handleUndo() {
    onUndo?.();
    onHide();
  }

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View
        accessibilityLiveRegion="polite"
        style={[styles.toast, { backgroundColor: colors.text }]}
      >
        <AppText color="background" style={styles.text}>
          {text}
        </AppText>
        {onUndo ? (
          <Pressable accessibilityRole="button" onPress={handleUndo} style={styles.undo}>
            <AppText color="background" style={styles.undoText}>
              Desfazer
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    // "fixed" só existe na web, onde a página rola junto com o documento.
    position: Platform.select({ web: "fixed" as ViewStyle["position"], default: "absolute" }),
    left: 16,
    right: 16,
    bottom: 24,
    alignItems: "center",
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: 560,
    minHeight: 56,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: 8,
  },
  text: { flexShrink: 1, paddingRight: 8, paddingVertical: 8 },
  undo: { minHeight: 44, paddingHorizontal: 10, justifyContent: "center" },
  undoText: { fontWeight: "700", textDecorationLine: "underline" },
});
