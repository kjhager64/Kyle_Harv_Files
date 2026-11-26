// App entry route ("/"): send people straight to the Dashboard tab.
import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/dashboard" />;
}
