import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeContext } from "@contexts/ThemeContext";
import { useIsPrinting } from "@hooks/useIsPrinting";

interface PageProps {
  isCompact: boolean;
  children: React.ReactNode;
}

/** Na web quem rola é o documento, para a impressão não cortar o conteúdo. */
export function Page({ isCompact, children }: PageProps) {
  const { colors } = useThemeContext();
  const insets = useSafeAreaInsets();
  const isPrinting = useIsPrinting();
  const gutter = isCompact ? 16 : 28;

  const content = (
    <View
      style={[
        styles.content,
        !isPrinting && {
          paddingTop: insets.top + gutter,
          paddingBottom: insets.bottom + gutter,
          paddingLeft: insets.left + gutter,
          paddingRight: insets.right + gutter,
        },
      ]}
    >
      {children}
    </View>
  );

  const pageStyle = [styles.page, { backgroundColor: colors.background }];
  if (Platform.OS === "web") return <View style={pageStyle}>{content}</View>;
  return (
    <ScrollView style={pageStyle} keyboardShouldPersistTaps="handled">
      {content}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  content: { width: "100%", maxWidth: 1120, alignSelf: "center" },
});
