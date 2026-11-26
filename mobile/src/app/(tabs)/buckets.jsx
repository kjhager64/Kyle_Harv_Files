// Buckets screen: list, create, and open a bucket's detail page.
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../../components/Screen";
import Botanical from "../../components/Botanical";
import BucketCard from "../../components/BucketCard";
import { CreateBucketSheet } from "../../components/sheets";
import { colors, cardStyle } from "../../constants/theme";
import { useHarvest } from "../../state/HarvestContext";

export default function BucketsScreen() {
  const router = useRouter();
  const { buckets, createBucket } = useHarvest();
  const [creating, setCreating] = useState(false);
  const savings = buckets.filter((b) => b.type === "savings").length;
  const payoff = buckets.length - savings;

  return (
    <Screen>
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <Text style={styles.eyebrow}>Unified financial garden</Text>
          <Text style={styles.title}>Buckets</Text>
          <Text style={styles.sub}>{savings} growing plants · {payoff} payoff {payoff === 1 ? "tree" : "trees"}</Text>
        </View>
        <View style={styles.actions}>
          <Pressable
            style={styles.goalsBtn}
            onPress={() => router.push("/goals")}
            accessibilityLabel="Open goals"
          >
            <Ionicons name="flag-outline" size={16} color={colors.greenDark} />
            <Text style={styles.goalsBtnText}>Goals</Text>
          </Pressable>
          <Pressable style={styles.round} onPress={() => setCreating(true)} accessibilityLabel="Create bucket">
            <Ionicons name="add" size={24} color={colors.green} />
          </Pressable>
        </View>
      </View>

      {buckets.map((b) => (
        <BucketCard key={b.id} bucket={b} onPress={() => router.push(`/bucket/${b.id}`)} />
      ))}

      {buckets.length === 0 && (
        <View style={[styles.empty, cardStyle]}>
          <Botanical type="savings" progress={0} size={90} />
          <Text style={styles.emptyTitle}>Start your financial garden</Text>
          <Text style={styles.emptyText}>Create a savings or payoff goal. Harvest assigns its botanical representation.</Text>
        </View>
      )}

      <Pressable style={styles.create} onPress={() => setCreating(true)}>
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.createText}>Create Bucket</Text>
      </Pressable>

      {creating && (
        <CreateBucketSheet close={() => setCreating(false)} save={(form) => { createBucket(form); setCreating(false); }} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 22, marginHorizontal: 1 },
  headingCopy: { flexShrink: 1, marginRight: 10 },
  actions: { flexDirection: "row", alignItems: "center", gap: 8 },
  goalsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 46,
    paddingHorizontal: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#cadac3",
    backgroundColor: colors.greenPale,
  },
  goalsBtnText: { fontSize: 13, fontWeight: "700", color: colors.greenDark },
  eyebrow: { color: colors.green, fontSize: 12, fontStyle: "italic", fontFamily: "serif", marginBottom: 4 },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -1, color: colors.ink },
  sub: { marginTop: 7, color: colors.muted, fontSize: 12 },
  round: { width: 46, height: 46, borderRadius: 14, borderWidth: 1, borderColor: "#cadac3", backgroundColor: colors.greenPale, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", padding: 24, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: colors.ink, marginTop: 6 },
  emptyText: { marginTop: 6, textAlign: "center", color: colors.muted, fontSize: 12, lineHeight: 18 },
  create: { marginTop: 6, minHeight: 48, borderRadius: 13, backgroundColor: colors.green, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  createText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});