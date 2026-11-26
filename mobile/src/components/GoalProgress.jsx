// Harvest Mobile Component

import { StyleSheet, Text, View } from "react-native";
import ProgressBar from "./ProgressBar";
import { colors } from "../constants/theme";
import { bucketProgress } from "../utils/finance";
import { money } from "../utils/format";

export default function GoalProgress({ bucket, showAmounts = true }) {
  if (!bucket) return null;

  const rawProgress = bucketProgress(bucket);
  const safeProgress = Number.isFinite(rawProgress)
    ? Math.max(0, Math.min(100, rawProgress))
    : 0;
  const isSavings = bucket.type === "savings";
  const currentValue = Number.isFinite(Number(bucket.balance))
    ? Number(bucket.balance)
    : 0;
  const referenceValue = isSavings
    ? Number(bucket.target) || 0
    : Number(bucket.startingBalance || bucket.target) || 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Text style={styles.label}>
          {isSavings ? "Savings progress" : "Payoff progress"}
        </Text>
        <Text style={styles.pct}>{Math.round(safeProgress)}%</Text>
      </View>

      <ProgressBar value={safeProgress} type={bucket.type} />

      {showAmounts && (
        <View style={styles.bottomRow}>
          <Text style={styles.meta}>
            {isSavings
              ? `${money(currentValue)} saved`
              : `${money(currentValue)} remaining`}
          </Text>
          <Text style={styles.meta}>
            {isSavings
              ? `Target ${money(referenceValue)}`
              : `Started ${money(referenceValue)}`}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 6,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
  },
  pct: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.ink,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  meta: {
    fontSize: 11,
    color: colors.muted,
  },
});