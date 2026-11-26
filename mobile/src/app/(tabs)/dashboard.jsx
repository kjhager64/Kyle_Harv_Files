// Home screen (the "Home" screen in the Figma Make prototype).
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../../components/Screen";
import Botanical from "../../components/Botanical";
import { cardStyle, colors } from "../../constants/theme";
import { useHarvest } from "../../state/HarvestContext";
import { bucketProgress, trackedTotals } from "../../utils/finance";
import { money, prettyDate } from "../../utils/format";

const amount = (value, hidden) => (hidden ? "••••••" : money(value));

export default function DashboardScreen() {
  const router = useRouter();
  const { buckets, activities, hidden, setHidden, beginProjection } = useHarvest();
  const totals = trackedTotals(buckets);
  const upcoming = [...activities].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2);

  return (
    <Screen>
      <View style={styles.brandRow}>
        <View>
          <View style={styles.brand}>
            <Ionicons name="leaf" size={27} color="#65a95f" />
            <Text style={styles.brandText}>Harvest</Text>
          </View>
          <Text style={styles.tagline}>You reap what you sow.</Text>
        </View>
        <Pressable onPress={() => setHidden(!hidden)} hitSlop={10} accessibilityLabel="Show or hide amounts">
          <Ionicons name={hidden ? "eye-outline" : "eye-off-outline"} size={24} color={colors.ink} />
        </Pressable>
      </View>

      <View style={[styles.card, styles.balanceCard]}>
        <View style={styles.balanceTitle}>
          <Text style={styles.balanceTitleText}>Harvest Balance</Text>
          <Ionicons name="scale-outline" size={20} color="#3e4c3f" />
        </View>
        <Text style={[styles.balance, totals.balance < 0 && { color: "#873b32" }]}>
          {amount(totals.balance, hidden)}
        </Text>
        <Text style={styles.balanceNote}>Tracked funds minus outstanding tracked debts in Harvest.</Text>
        <View style={styles.breakdown}>
          <View style={styles.breakdownCell}>
            <Text style={styles.small}>Tracked funds</Text>
            <Text style={styles.breakdownValue}>{amount(totals.funds, hidden)}</Text>
          </View>
          <View style={[styles.breakdownCell, styles.breakdownRight]}>
            <Text style={styles.small}>Outstanding debts</Text>
            <Text style={styles.breakdownValue}>{amount(totals.debts, hidden)}</Text>
          </View>
        </View>
        <Text style={styles.disclaimer}>This is not necessarily net worth or available spending money.</Text>
      </View>

      <View style={styles.sectionRow}>
        <View>
          <Text style={styles.h2}>Your garden</Text>
          <Text style={styles.small}>{buckets.length} tracked financial goals</Text>
        </View>
        <Pressable onPress={() => router.push("/buckets")} hitSlop={8}>
          <Text style={styles.link}>View garden</Text>
        </Pressable>
      </View>
      <View style={styles.strip}>
        {buckets.slice(0, 4).map((b) => (
          <Pressable key={b.id} style={styles.stripItem} onPress={() => router.push(`/bucket/${b.id}`)}>
            <Botanical type={b.type} progress={bucketProgress(b)} size={60} />
            <Text style={styles.stripName} numberOfLines={1}>{b.name}</Text>
            <Text style={styles.stripPct}>{Math.round(bucketProgress(b))}%</Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={[styles.card, styles.cta]} onPress={() => { beginProjection("harvest"); router.push("/projections"); }}>
        <View style={styles.iconTile}>
          <Ionicons name="trending-up" size={23} color={colors.green} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.ctaTitle}>Create a projection</Text>
          <Text style={styles.small}>Explore a scenario without changing your records</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.ink} />
      </Pressable>

      <View style={styles.sectionRow}>
        <View>
          <Text style={styles.h2}>Coming up</Text>
          <Text style={styles.small}>Scheduled, not yet confirmed</Text>
        </View>
        <Pressable onPress={() => router.push("/calendar")} hitSlop={8}>
          <Text style={styles.link}>Calendar</Text>
        </Pressable>
      </View>
      {upcoming.length === 0 && (
        <View style={[styles.card, { padding: 20, alignItems: "center" }]}><Text style={styles.small}>No scheduled activities yet.</Text></View>
      )}
      {upcoming.map((a) => (
        <View key={a.id} style={[styles.card, styles.upcomingRow]}>
          <View style={styles.activityIcon}>
            <Ionicons name="receipt-outline" size={18} color={colors.green} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.upcomingName}>{a.name}</Text>
            <Text style={styles.small}>{prettyDate(a.date)} · {a.recurrence}</Text>
          </View>
          <Text style={styles.upcomingAmount}>{money(a.amount)}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: cardStyle,
  brandRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandText: { fontSize: 22, fontWeight: "800", color: colors.ink },
  tagline: { paddingLeft: 35, color: colors.muted, fontSize: 11, fontStyle: "italic", fontFamily: "serif" },
  balanceCard: { marginTop: 22, padding: 18, backgroundColor: "#eef4e8", borderColor: "#cfd8c9" },
  balanceTitle: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  balanceTitleText: { color: "#3e4c3f", fontSize: 13, fontWeight: "700" },
  balance: { marginTop: 8, fontSize: 36, fontWeight: "800", letterSpacing: -1.4, color: colors.ink },
  balanceNote: { marginTop: 4, color: "#4f5a50", fontSize: 11, lineHeight: 15 },
  breakdown: { flexDirection: "row", marginTop: 16, paddingTop: 13, borderTopWidth: 1, borderTopColor: "#ced8c9" },
  breakdownCell: { flex: 1, gap: 4 },
  breakdownRight: { paddingLeft: 16, borderLeftWidth: 1, borderLeftColor: "#ced8c9" },
  breakdownValue: { fontSize: 15, fontWeight: "700", color: colors.ink },
  disclaimer: { marginTop: 12, color: colors.muted, fontSize: 10, fontStyle: "italic" },
  small: { color: colors.muted, fontSize: 11 },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 24, marginBottom: 11, marginHorizontal: 2 },
  h2: { fontSize: 19, fontWeight: "800", color: colors.ink, letterSpacing: -0.4 },
  link: { color: colors.green, fontSize: 13, fontWeight: "700" },
  strip: { flexDirection: "row", gap: 7 },
  stripItem: { flex: 1, alignItems: "center", paddingTop: 6, paddingBottom: 8, paddingHorizontal: 3, borderWidth: 1, borderColor: colors.line, borderRadius: 15, backgroundColor: "rgba(255,254,251,0.83)" },
  stripName: { width: "100%", textAlign: "center", fontSize: 10, fontWeight: "700", color: colors.ink },
  stripPct: { marginTop: 3, color: colors.muted, fontSize: 10 },
  cta: { flexDirection: "row", alignItems: "center", gap: 11, marginTop: 16, padding: 12, minHeight: 78 },
  iconTile: { width: 45, height: 45, borderRadius: 14, backgroundColor: colors.greenPale, alignItems: "center", justifyContent: "center" },
  ctaTitle: { fontSize: 14, fontWeight: "700", color: colors.ink, marginBottom: 4 },
  upcomingRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8 },
  activityIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.greenPale, alignItems: "center", justifyContent: "center" },
  upcomingName: { fontSize: 13, fontWeight: "700", color: colors.ink, marginBottom: 3 },
  upcomingAmount: { fontSize: 12, fontWeight: "700", color: colors.ink },
});
