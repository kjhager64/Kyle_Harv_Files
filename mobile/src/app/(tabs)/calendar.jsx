// Calendar: month grid, scheduled activities for a day, add/edit/delete.
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../../components/Screen";
import { ScheduleSheet } from "../../components/sheets";
import { cardStyle, colors } from "../../constants/theme";
import { useHarvest } from "../../state/HarvestContext";
import { recurrenceOccursOn } from "../../utils/finance";
import { money, prettyDate } from "../../utils/format";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const pad = (n) => String(n).padStart(2, "0");

export default function CalendarScreen() {
  const { buckets, activities, saveActivity, deleteActivity } = useHarvest();
  const now = new Date();
  const [month, setMonth] = useState(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)));
  const [selected, setSelected] = useState(`${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`);
  const [sheet, setSheet] = useState(null); // { activity? } when open

  const year = month.getUTCFullYear();
  const mi = month.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, mi, 1)).getUTCDay();
  const dayCount = new Date(Date.UTC(year, mi + 1, 0)).getUTCDate();
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = i - firstDay + 1;
    return d >= 1 && d <= dayCount ? d : null;
  });
  const dateFor = (d) => `${year}-${pad(mi + 1)}-${pad(d)}`;
  const move = (offset) => {
    const next = new Date(Date.UTC(year, mi + offset, 1));
    setMonth(next);
    setSelected(`${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-01`);
  };
  const forDay = activities.filter((a) => recurrenceOccursOn(a, selected));

  return (
    <Screen>
      <View style={styles.heading}>
        <View>
          <Text style={styles.eyebrow}>Financial schedule</Text>
          <Text style={styles.title}>Calendar</Text>
        </View>
        <Pressable style={styles.round} onPress={() => setSheet({})} accessibilityLabel="Schedule activity">
          <Ionicons name="add" size={24} color={colors.green} />
        </Pressable>
      </View>

      <View style={[styles.card, { padding: 14 }]}>
        <View style={styles.monthRow}>
          <Pressable style={styles.navBtn} onPress={() => move(-1)} accessibilityLabel="Previous month">
            <Ionicons name="chevron-back" size={20} color={colors.green} />
          </Pressable>
          <Text style={styles.month}>{MONTHS[mi]} {year}</Text>
          <Pressable style={styles.navBtn} onPress={() => move(1)} accessibilityLabel="Next month">
            <Ionicons name="chevron-forward" size={20} color={colors.green} />
          </Pressable>
        </View>
        <View style={styles.grid}>
          {DAYS.map((d, i) => <Text key={i} style={styles.dow}>{d}</Text>)}
          {cells.map((d, i) => {
            if (!d) return <View key={i} style={styles.cell} />;
            const date = dateFor(d);
            const has = activities.some((a) => recurrenceOccursOn(a, date));
            const on = date === selected;
            return (
              <Pressable key={i} style={styles.cell} onPress={() => setSelected(date)}>
                <View style={[styles.dayCircle, on && styles.dayOn]}>
                  <Text style={[styles.dayText, on && { color: "#fff", fontWeight: "800" }]}>{d}</Text>
                </View>
                {has && <View style={[styles.dot, on && { backgroundColor: "#fff" }]} />}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.h2}>{prettyDate(selected)}</Text>
        <Text style={styles.small}>Scheduled, not confirmed</Text>
      </View>
      {forDay.length ? (
        forDay.map((a) => (
          <Pressable key={a.id} style={[styles.card, styles.row]} onPress={() => setSheet({ activity: a })}>
            <View style={styles.activityIcon}><Ionicons name="receipt-outline" size={18} color={a.type === "expense" ? colors.red : colors.green} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{a.name}</Text>
              <Text style={styles.small}>{a.type.replace("-", " ")} · {a.recurrence}</Text>
            </View>
            <Text style={styles.amount}>{money(a.amount)}</Text>
            <Ionicons name="pencil" size={15} color={colors.ink} />
          </Pressable>
        ))
      ) : (
        <View style={[styles.card, { padding: 20, alignItems: "center" }]}>
          <Text style={styles.small}>No scheduled activities for this date.</Text>
          <Pressable onPress={() => setSheet({})} hitSlop={8} style={{ marginTop: 8 }}>
            <Text style={styles.link}>Schedule one</Text>
          </Pressable>
        </View>
      )}
      <Text style={styles.note}>Scheduled activities remain pending until they are separately recorded as actual transactions.</Text>

      {sheet && (
        <ScheduleSheet
          activity={sheet.activity}
          defaultDate={selected}
          buckets={buckets}
          close={() => setSheet(null)}
          save={(form) => { saveActivity(form, sheet.activity?.id); setSheet(null); }}
          remove={() => { deleteActivity(sheet.activity.id); setSheet(null); }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: cardStyle,
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20, marginHorizontal: 1 },
  eyebrow: { color: colors.green, fontSize: 12, fontStyle: "italic", fontFamily: "serif", marginBottom: 4 },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -1, color: colors.ink },
  round: { width: 46, height: 46, borderRadius: 14, borderWidth: 1, borderColor: "#cadac3", backgroundColor: colors.greenPale, alignItems: "center", justifyContent: "center" },
  monthRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  navBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.greenPale, alignItems: "center", justifyContent: "center" },
  month: { fontSize: 16, fontWeight: "800", color: colors.ink },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  dow: { width: `${100 / 7}%`, textAlign: "center", color: "#3e4c3f", fontSize: 11, fontWeight: "800", paddingBottom: 8 },
  cell: { width: `${100 / 7}%`, height: 46, alignItems: "center", justifyContent: "center" },
  dayCircle: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  dayOn: { backgroundColor: colors.green },
  dayText: { fontSize: 13, color: colors.ink, fontWeight: "600" },
  dot: { position: "absolute", bottom: 3, width: 5, height: 5, borderRadius: 3, backgroundColor: "#c0704f" },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 24, marginBottom: 11, marginHorizontal: 2 },
  h2: { fontSize: 19, fontWeight: "800", color: colors.ink, letterSpacing: -0.4 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, marginBottom: 8 },
  activityIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: "#f3e5e0", alignItems: "center", justifyContent: "center" },
  name: { fontSize: 14, fontWeight: "700", color: colors.ink, marginBottom: 2 },
  small: { color: colors.muted, fontSize: 11 },
  amount: { fontSize: 13, fontWeight: "800", color: colors.ink },
  link: { color: colors.green, fontWeight: "700", fontSize: 13 },
  note: { marginTop: 10, color: colors.muted, fontSize: 11, lineHeight: 16 },
});
