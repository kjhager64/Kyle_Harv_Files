import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../components/Screen";
import GoalProgress from "../components/GoalProgress";
import { CreateBucketSheet } from "../components/sheets";
import { cardStyle, colors } from "../constants/theme";
import { useHarvest } from "../state/HarvestContext";
import { money } from "../utils/format";

export default function GoalsScreen() {
  const router = useRouter();
  const { buckets, createBucket } = useHarvest();
  const [creating, setCreating] = useState(false);

  const savingsBuckets = buckets.filter((b) => b.type === "savings");
  const payoffBuckets = buckets.filter((b) => b.type !== "savings");

  const totalSaved = savingsBuckets.reduce(
    (sum, b) => sum + (Number.isFinite(Number(b.balance)) ? Number(b.balance) : 0),
    0
  );
  const totalRemaining = payoffBuckets.reduce(
    (sum, b) => sum + (Number.isFinite(Number(b.balance)) ? Number(b.balance) : 0),
    0
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>Progress tracker</Text>
            <Text style={styles.title}>Goals</Text>
            <Text style={styles.sub}>
              {savingsBuckets.length} savings · {payoffBuckets.length} payoff
            </Text>
          </View>
          <Pressable
            style={styles.addBtn}
            onPress={() => setCreating(true)}
            accessibilityLabel="Create goal bucket"
          >
            <Ionicons name="add" size={22} color={colors.green} />
          </Pressable>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, cardStyle]}>
            <Text style={styles.summaryLabel}>Saved toward goals</Text>
            <Text style={styles.summaryValue}>{money(totalSaved)}</Text>
          </View>
          <View style={[styles.summaryCard, cardStyle]}>
            <Text style={styles.summaryLabel}>Remaining payoff</Text>
            <Text style={styles.summaryValue}>{money(totalRemaining)}</Text>
          </View>
        </View>

        {buckets.length === 0 ? (
          <View style={[styles.emptyCard, cardStyle]}>
            <Text style={styles.emptyTitle}>No goals yet</Text>
            <Text style={styles.emptyText}>
              Create a savings or payoff bucket to track progress here.
            </Text>
            <Pressable style={styles.primaryBtn} onPress={() => setCreating(true)}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Create Goal</Text>
            </Pressable>
          </View>
        ) : (
          buckets.map((bucket) => (
            <Pressable
              key={bucket.id}
              style={[styles.goalCard, cardStyle]}
              onPress={() => router.push(`/bucket/${bucket.id}`)}
            >
              <View style={styles.goalTop}>
                <Text style={styles.goalName}>{bucket.name || "Untitled goal"}</Text>
                <Text style={styles.goalType}>
                  {bucket.type === "savings" ? "Savings" : "Payoff"}
                </Text>
              </View>
              <GoalProgress bucket={bucket} showAmounts={true} />
            </Pressable>
          ))
        )}
      </ScrollView>

      {creating && (
        <CreateBucketSheet
          close={() => setCreating(false)}
          save={(form) => {
            createBucket(form);
            setCreating(false);
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 28 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerCopy: { flexShrink: 1, marginRight: 10 },
  eyebrow: {
    color: colors.green,
    fontSize: 12,
    fontStyle: "italic",
    fontFamily: "serif",
    marginBottom: 2,
  },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.8, color: colors.ink },
  sub: { marginTop: 4, color: colors.muted, fontSize: 12 },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#cadac3",
    backgroundColor: colors.greenPale,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  summaryCard: { flex: 1, padding: 14 },
  summaryLabel: { fontSize: 11, color: colors.muted, fontWeight: "600" },
  summaryValue: { marginTop: 6, fontSize: 18, fontWeight: "800", color: colors.ink },
  goalCard: { padding: 14, marginBottom: 12 },
  goalTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  goalName: { fontSize: 16, fontWeight: "700", color: colors.ink },
  goalType: { fontSize: 11, fontWeight: "700", color: colors.greenDark },
  emptyCard: { padding: 22, alignItems: "center" },
  emptyTitle: { fontSize: 17, fontWeight: "800", color: colors.ink },
  emptyText: {
    marginTop: 6,
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
  },
  primaryBtn: {
    marginTop: 14,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.green,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  primaryBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
});