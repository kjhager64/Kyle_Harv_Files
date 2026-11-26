// Root layout: shared state + a Stack. The (tabs) group is the bottom menu;
// bucket/[id] is the bucket detail page pushed on top of it.
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { HarvestProvider } from "../state/HarvestContext";

export default function RootLayout() {
  return (
    <HarvestProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="bucket/[id]" />
      </Stack>
    </HarvestProvider>
  );
}
