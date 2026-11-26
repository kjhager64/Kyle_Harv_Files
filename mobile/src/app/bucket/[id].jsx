// Bucket detail page: progress, amounts, record activity, history, dig up.
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../../components/Screen";
import Botanical from "../../components/Botanical";
import { Button } from "../../components/Form";
import { BucketTransactionSheet, RemoveBucketSheet } from "../../components/sheets";
import { cardStyle, colors } from "../../constants/theme";
import { useHarvest } from "../../state/HarvestContext";
import { bucketProgress } from "../../utils/finance";
import { money, prettyDate } from "../../utils/format";
import GoalProgress from "../../components/GoalProgress";

export default function BucketDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { buckets, recordBucketTransaction, removeBucket } = useHarvest();
  const [sheet, setSheet] = useState(null); // "transaction" | "remove" | null
  const bucket = buckets.find((b) => b.id === id);
  if (!bucket) return <View style={{ flex: 1, backgroundColor: colors.background }} />; // e.g. just removed

  const progress = bucketProgress(bucket);
  const savings = bucket.type === "savings";
  const history = bucket.transactions || [];

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={26} color={colors.ink} />
        </Pressable>
        <View style={{ alignItems: "center", flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>{bucket.name}</Text>
          <Text style={styles.sub}>{savings ? "Savings goal" : "Payoff goal"}</Text>
        </View>
        <Pressable onPress={() => setSheet("remove")} hitSlop={10} accessibilityLabel="Dig up bucket">
          <Ionicons name="trash-outline" size={22} color={colors.red} />
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Botanical type={bucket.type} progress={progress} size={190} />
        <Text style={styles.pct}>{Math.max(0, Math.round(progress))}%</Text>
        <GoalProgress bucket={bucket} showAmounts={false} />
        <Text style={styles.sub}>{savings ? "of savings target" : "of principal repaid"}</Text>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryCell}>
          <Text style={styles.sub}>{savings ? "Current saved" : "Outstanding debt"}</Text>
          <Text style={styles.summaryValue}>{money(bucket.balance)}</Text>
        </View>
        <View style={[styles.summaryCell, styles.summaryRight]}>
          <Text style={styles.sub}>{savings ? "Savings target" : "Starting principal"}</Text>
          <Text style={styles.summaryValue}>{money(savings ? bucket.target : bucket.startingBalance)}</Text>
        </View>
      </View>

      <Button title={savings ? "Record transaction" : "Record debt activity"} onPress={() => setSheet("transaction")} />

      <View style={[styles.card, { marginTop: 8 }]}>
        <DetailRow icon="calendar-outline" label="Target date" value={bucket.targetDate ? prettyDate(bucket.targetDate) : "Not set"} />
        <DetailRow icon="repeat-outline" label="Recurring amount" value={bucket.recurring ? `${money(bucket.recurring)} / month` : "Not set"} last={savings} />
        {!savings && <DetailRow icon="cash-outline" label="Interest assumption" value={`${bucket.interestRate ?? 0}% APR`} last />}
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.h2}>Transaction history</Text>
        <Text style={styles.sub}>Recorded activity</Text>
      </View>
      <View style={[styles.card, { padding: 14 }]}>
        {history.length ? (
          history.slice(0, 5).map((t) => (
            <View key={t.id} style={styles.historyRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.historyNote}>{t.note}</Text>
                <Text style={styles.sub}>{prettyDate(t.date)} · {t.kind.replace("-", " ")}</Text>
              </View>
              <Text style={styles.historyAmount}>{money(t.amount)}</Text>
            </View>
          ))
        ) : (
          <Text style={[styles.sub, { textAlign: "center", paddingVertical: 8 }]}>No recorded transactions for this bucket.</Text>
        )}
      </View>

      <Pressable style={styles.dig} onPress={() => setSheet("remove")}>
        <Ionicons name="trash-outline" size={17} color={colors.red} />
        <Text style={styles.digText}>Dig up bucket</Text>
      </Pressable>

      {sheet === "transaction" && (
        <BucketTransactionSheet
          bucket={bucket}
          buckets={buckets}
          close={() => setSheet(null)}
          confirm={(kind, amount, note, fundingId) => {
            const problem = recordBucketTransaction(bucket.id, kind, amount, note, fundingId);
            if (!problem) setSheet(null);
            return problem;
          }}
        />
      )}
      {sheet === "remove" && (
        <RemoveBucketSheet
          bucket={bucket}
          close={() => setSheet(null)}
          confirm={() => { setSheet(null); removeBucket(bucket.id); router.back(); }}
        />
      )}
    </Screen>
  );
}

function DetailRow({ icon, label, value, last }) {
  return (
    <View style={[styles.detailRow, !last && styles.detailBorder]}>
      <Ionicons name={icon} size={19} color={colors.green} />
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, paddingHorizontal: 14 },
  header: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: "800", color: colors.ink, letterSpacing: -0.5 },
  sub: { color: colors.muted, fontSize: 12 },
  hero: { alignItems: "center", marginVertical: 10 },
  pct: { fontSize: 34, fontWeight: "800", color: colors.ink, marginTop: 4, letterSpacing: -1 },
  summary: { flexDirection: "row", marginVertical: 14 },
  summaryCell: { flex: 1, gap: 4 },
  summaryRight: { paddingLeft: 16, borderLeftWidth: 1, borderLeftColor: colors.line },
  summaryValue: { fontSize: 22, fontWeight: "800", color: colors.ink, letterSpacing: -0.6 },
  detailRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 14 },
  detailBorder: { borderBottomWidth: 1, borderBottomColor: colors.line },
  detailLabel: { flex: 1, fontSize: 13, color: colors.ink },
  detailValue: { fontSize: 13, fontWeight: "700", color: colors.ink },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 24, marginBottom: 11, marginHorizontal: 2 },
  h2: { fontSize: 19, fontWeight: "800", color: colors.ink, letterSpacing: -0.4 },
  historyRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  historyNote: { fontSize: 13, fontWeight: "700", color: colors.ink, marginBottom: 2, textTransform: "capitalize" },
  historyAmount: { fontSize: 13, fontWeight: "800", color: colors.ink },
  dig: { marginTop: 22, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 46 },
  digText: { color: colors.red, fontWeight: "700", fontSize: 14 },
});
