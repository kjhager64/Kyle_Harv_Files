// A bucket row (the prototype's "garden card"): plant/tree + amounts + progress.
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Botanical from "./Botanical";
import ProgressBar from "./ProgressBar";
import { cardStyle, colors } from "../constants/theme";
import { bucketProgress } from "../utils/finance";
import { money } from "../utils/format";

export default function BucketCard({ bucket, onPress }) {
  const progress = bucketProgress(bucket);
  const savings = bucket.type === "savings";
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Botanical type={bucket.type} progress={progress} size={72} />
      <View style={styles.content}>
        <Text style={styles.type}>{savings ? "Savings goal" : "Payoff goal"}</Text>
        <Text style={styles.name} numberOfLines={1}>{bucket.name}</Text>
        <Text style={styles.amount}>{savings ? money(bucket.balance) : `${money(bucket.balance)} owed`}</Text>
        <View style={styles.row}>
          <Text style={styles.rowText}>{savings ? `Target ${money(bucket.target)}` : `Started at ${money(bucket.startingBalance)}`}</Text>
          <Text style={styles.pct}>{Math.round(progress)}%</Text>
        </View>
        <ProgressBar value={progress} type={bucket.type} />
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 130, paddingVertical: 10, paddingLeft: 7, paddingRight: 12, marginBottom: 12 },
  content: { flex: 1, minWidth: 0 },
  type: { color: colors.green, fontSize: 10, fontWeight: "700", textTransform: "uppercase", marginBottom: 3 },
  name: { fontSize: 15, fontWeight: "700", color: colors.ink },
  amount: { fontSize: 19, fontWeight: "800", color: colors.ink, marginTop: 5, letterSpacing: -0.5 },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 8, marginBottom: 6 },
  rowText: { color: colors.muted, fontSize: 11 },
  pct: { color: colors.ink, fontSize: 11, fontWeight: "700" },
});
