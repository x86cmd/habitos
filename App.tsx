import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { HabitsProvider } from "@contexts/HabitsContext";
import { ThemeProvider } from "@contexts/ThemeContext";
import { HabitsScreen } from "@screens/HabitsScreen";
import { registerServiceWorker } from "@services/serviceWorker";

export default function App() {
  useEffect(() => {
    void registerServiceWorker();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StatusBar style="auto" />
        <HabitsProvider>
          <HabitsScreen />
        </HabitsProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
