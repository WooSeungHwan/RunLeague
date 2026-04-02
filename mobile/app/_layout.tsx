import "react-native-gesture-handler";

import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { SessionProvider } from "../src/lib/auth-context";

export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="light" />
      <Slot />
    </SessionProvider>
  );
}
