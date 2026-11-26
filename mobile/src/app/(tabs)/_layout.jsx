// Bottom menu: Home, Buckets, Calendar, Forecast (same as the Figma prototype).
// Every `name` must match a file in this folder exactly, otherwise the link breaks:
// dashboard.jsx, buckets.jsx, calendar.jsx, projections.jsx
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/theme";

const icon = (name) =>
  function TabIcon({ color, size }) {
    return <Ionicons name={name} size={size} color={color} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="dashboard"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.greenDark,
        tabBarInactiveTintColor: "#4f584f",
        tabBarActiveBackgroundColor: colors.greenPale,
        tabBarStyle: { backgroundColor: colors.paper, borderTopColor: colors.line, height: 72, paddingTop: 6, paddingBottom: 8, paddingHorizontal: 10 },
        tabBarItemStyle: { borderRadius: 14, marginHorizontal: 6 },
        tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: "Home", tabBarIcon: icon("home-outline") }} />
      <Tabs.Screen name="buckets" options={{ title: "Buckets", tabBarIcon: icon("leaf-outline") }} />
      <Tabs.Screen name="calendar" options={{ title: "Calendar", tabBarIcon: icon("calendar-outline") }} />
      <Tabs.Screen name="projections" options={{ title: "Forecast", tabBarIcon: icon("stats-chart-outline") }} />
    </Tabs>
  );
}
