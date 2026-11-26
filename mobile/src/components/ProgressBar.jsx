import { StyleSheet, View } from "react-native";
import { colors } from "../constants/theme";

export default function ProgressBar({ value, type }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: type === "payoff" ? colors.payoff : colors.green }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 7, borderRadius: 99, backgroundColor: colors.track, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 99 },
});
