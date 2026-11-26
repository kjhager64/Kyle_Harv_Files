// Forecast: what-if projections. Start from Harvest data or fresh, edit the
// assumptions, save scenarios, and compare two of them. Ported from the prototype.
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../../components/Screen";
import ProjectionChart from "../../components/ProjectionChart";
import { Button, Chips, Field, NumberInput } from "../../components/Form";
import { ProjectionTransactionSheet } from "../../components/sheets";
import { cardStyle, colors } from "../../constants/theme";
import { useHarvest } from "../../state/HarvestContext";
import { calculateProjection } from "../../utils/finance";
import { money, prettyDate } from "../../utils/format";

const TABS = ["projection", "saved", "compare"];
const PRESETS = [["1 mo", 1, "months"], ["6 mo", 6, "months"], ["1 yr", 1, "years"], ["5 yr", 5, "years"], ["30 yr", 30, "years"]];
const UNITS = ["days", "weeks", "months", "years"].map((u) => ({ value: u, label: u }));
const LIMITS = { years: 50, months: 600, weeks: 2608, days: 18263 };

export default function ForecastScreen() {
  const { draft, setDraft, beginProjection, saved, saveProjection, deleteSaved, loadSaved } = useHarvest();
  const [tab, setTab] = useState("projection");
  const [adding, setAdding] = useState(false);
  const [compareIds, setCompareIds] = useState(["", ""]);

  return (
    <Screen>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>What-if workspace</Text>
        <Text style={styles.title}>Forecast</Text>
      </View>

      <View style={styles.segmented}>
        {TABS.map((t) => (
          <Pressable key={t} style={[styles.segment, tab === t && styles.segmentOn]} onPress={() => setTab(t)}>
            <Text style={[styles.segmentText, tab === t && { color: colors.greenDark }]}>{t[0].toUpperCase() + t.slice(1)}</Text>
          </Pressable>
        ))}
      </View>

      {tab === "projection" && !draft && (
        <View style={styles.start}>
          <Ionicons name="leaf-outline" size={42} color={colors.green} />
          <Text style={styles.h2c}>Start a financial projection</Text>
          <Text style={styles.startText}>Choose a starting point. Both paths use the same calculations and never change your actual Harvest records.</Text>
          <PathCard icon="wallet-outline" title="Use My Harvest Data" text="Import balances and scheduled activities, then review them." onPress={() => beginProjection("harvest")} />
          <PathCard icon="add" title="Start Fresh" text="Build an independent scenario without a garden or calendar." onPress={() => beginProjection("fresh")} />
        </View>
      )}

      {tab === "projection" && draft && (
        <>
          <View style={styles.nameRow}>
            <Field label="Projection name" style={{ flex: 1, marginBottom: 0 }} value={draft.name} onChangeText={(t) => setDraft({ ...draft, name: t })} />
            <Pressable style={styles.newBtn} onPress={() => beginProjection("fresh")}><Text style={styles.link}>New</Text></Pressable>
          </View>
          <Editor draft={draft} setDraft={setDraft} save={() => { saveProjection(); setTab("saved"); }} addTransaction={() => setAdding(true)} />
        </>
      )}

      {tab === "saved" && (
        <>
          <View style={styles.sectionRow}>
            <Text style={styles.h2}>Saved projections</Text>
            <Text style={styles.small}>{saved.length} scenarios</Text>
          </View>
          {saved.length ? (
            saved.map((p) => (
              <View key={p.id} style={[styles.card, { padding: 14, marginBottom: 10 }]}>
                <View style={styles.savedTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.savedName}>{p.draft.name}</Text>
                    <Text style={styles.small}>Saved {prettyDate(p.createdAt.slice(0, 10))}</Text>
                  </View>
                  <Text style={styles.savedAmount}>{money(p.result.endingBalance)}</Text>
                </View>
                <Text style={[styles.small, { marginTop: 6 }]}>
                  Ends {prettyDate(p.result.endDate)} · {p.draft.transactions.filter((t) => t.enabled).length} included activities
                </Text>
                <View style={styles.savedActions}>
                  <Pressable onPress={() => { loadSaved(p); setTab("projection"); }} hitSlop={8}><Text style={styles.link}>Load copy</Text></Pressable>
                  <Pressable onPress={() => deleteSaved(p.id)} hitSlop={8}><Text style={[styles.link, { color: colors.red }]}>Delete</Text></Pressable>
                </View>
              </View>
            ))
          ) : (
            <View style={[styles.card, styles.empty]}><Text style={styles.small}>Save a projection to access it here.</Text></View>
          )}
        </>
      )}

      {tab === "compare" && <Compare saved={saved} ids={compareIds} setIds={setCompareIds} />}

      {adding && (
        <ProjectionTransactionSheet
          close={() => setAdding(false)}
          save={(t) => { setDraft({ ...draft, transactions: [...draft.transactions, t] }); setAdding(false); }}
        />
      )}
    </Screen>
  );
}

function Editor({ draft, setDraft, save, addTransaction }) {
  const result = useMemo(() => calculateProjection(draft), [draft]);
  const limit = LIMITS[draft.durationUnit];
  const valid =
    Number.isFinite(draft.startingFunds) && draft.startingFunds >= 0 &&
    Number.isFinite(draft.startingDebts) && draft.startingDebts >= 0 &&
    Number.isFinite(draft.durationValue) && draft.durationValue > 0 && draft.durationValue <= limit;
  const update = (id, patch) => setDraft({ ...draft, transactions: draft.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)) });

  return (
    <>
      <View style={[styles.card, { padding: 16, marginTop: 14 }]}>
        <View style={styles.summaryTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.small}>Harvest Projected Balance</Text>
            <Text style={styles.big}>{valid ? money(result.endingBalance) : "Review inputs"}</Text>
          </View>
          <View style={styles.badge}><Text style={styles.badgeText}>{draft.source === "harvest" ? "Harvest data" : "Fresh"}</Text></View>
        </View>
        <Text style={[styles.small, { marginVertical: 8 }]}>{prettyDate(draft.startDate)} to {valid ? prettyDate(result.endDate) : "—"}</Text>
        {valid ? (
          <ProjectionChart points={result.points} name={draft.name || "Current projection"} />
        ) : (
          <Text style={styles.error}>Enter nonnegative balances and a duration within the 50-year prototype limit.</Text>
        )}
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.h2}>Starting position</Text>
        <Text style={styles.small}>Simulation only</Text>
      </View>
      <View style={[styles.card, styles.twoCol]}>
        <NumberInput style={{ flex: 1, marginBottom: 0 }} label="Starting funds" value={draft.startingFunds} onChange={(n) => setDraft({ ...draft, startingFunds: n })} />
        <NumberInput style={{ flex: 1, marginBottom: 0 }} label="Outstanding debts" value={draft.startingDebts} onChange={(n) => setDraft({ ...draft, startingDebts: n })} />
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.h2}>Timeframe</Text>
        <Text style={styles.small}>Assumptions are preserved</Text>
      </View>
      <View style={styles.presets}>
        {PRESETS.map(([label, value, unit]) => {
          const on = draft.durationValue === value && draft.durationUnit === unit;
          return (
            <Pressable key={label} style={[styles.preset, on && styles.presetOn]} onPress={() => setDraft({ ...draft, durationValue: value, durationUnit: unit })}>
              <Text style={[styles.presetText, on && { color: colors.greenDark }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={[styles.card, { padding: 14 }]}>
        <NumberInput label="Custom" value={draft.durationValue} onChange={(n) => setDraft({ ...draft, durationValue: n })} keyboardType="number-pad" />
        <Chips label="Unit" options={UNITS} value={draft.durationUnit} onChange={(u) => setDraft({ ...draft, durationUnit: u })} />
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.h2}>Projection transactions</Text>
        <Pressable onPress={addTransaction} hitSlop={8} style={styles.addRow}>
          <Ionicons name="add" size={16} color={colors.green} /><Text style={styles.link}>Add</Text>
        </Pressable>
      </View>
      <View style={[styles.card, { paddingHorizontal: 14 }]}>
        {draft.transactions.length ? (
          draft.transactions.map((t, i) => (
            <View key={t.id} style={[styles.txRow, i > 0 && styles.txBorder, !t.enabled && { opacity: 0.5 }]}>
              <Switch
                value={t.enabled}
                onValueChange={(v) => update(t.id, { enabled: v })}
                trackColor={{ true: colors.green, false: "#d5d7d0" }}
                thumbColor="#fff"
                accessibilityLabel={`${t.enabled ? "Exclude" : "Include"} ${t.name}`}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.txName}>{t.name}</Text>
                <Text style={styles.small}>{t.type.replace("-", " ")} · {t.recurrence}</Text>
              </View>
              <AmountBox value={t.amount} onChange={(amount) => update(t.id, { amount })} />
            </View>
          ))
        ) : (
          <Text style={[styles.small, { textAlign: "center", paddingVertical: 16 }]}>No hypothetical transactions. Add income or expenses to model change.</Text>
        )}
      </View>

      <View style={{ height: 18 }} />
      <Button title="Save as new projection" onPress={save} disabled={!valid} icon={<Ionicons name="save-outline" size={18} color="#fff" />} />
      <Text style={styles.disclaimer}>
        Prototype projection. Results are estimates, not guarantees or financial advice. Deposits, withdrawals, tracked transfers, and principal-only debt payments do not change Harvest Balance.
      </Text>
    </>
  );
}

function AmountBox({ value, onChange }) {
  const [text, setText] = useState(String(value));
  return (
    <TextInput
      style={styles.amountBox}
      keyboardType="decimal-pad"
      value={text}
      onChangeText={(t) => {
        setText(t);
        const n = Number(t);
        if (t.trim() !== "" && Number.isFinite(n) && n >= 0) onChange(n);
      }}
    />
  );
}

function Compare({ saved, ids, setIds }) {
  const first = saved.find((p) => p.id === ids[0]);
  const second = saved.find((p) => p.id === ids[1]);
  const commonDate = first && second ? (first.result.endDate < second.result.endDate ? first.result.endDate : second.result.endDate) : "";
  const valueAt = (p, date) => [...p.result.points].reverse().find((pt) => pt.date <= date)?.value ?? p.result.points[0]?.value ?? 0;
  const options = (exclude) => [{ value: "", label: "Select" }, ...saved.filter((p) => p.id !== exclude).map((p) => ({ value: p.id, label: p.draft.name }))];

  return (
    <>
      <View style={styles.sectionRow}>
        <Text style={styles.h2}>Compare scenarios</Text>
        <Text style={styles.small}>Select two saved projections</Text>
      </View>
      <View style={[styles.card, { padding: 14 }]}>
        <Chips label="Scenario A" options={options(ids[1])} value={ids[0]} onChange={(v) => setIds([v, ids[1]])} />
        <Chips label="Scenario B" options={options(ids[0])} value={ids[1]} onChange={(v) => setIds([ids[0], v])} />
      </View>
      {first && second ? (
        <View style={[styles.card, { padding: 16, marginTop: 12 }]}>
          <ProjectionChart points={first.result.points} secondary={second.result.points} name={first.draft.name} secondaryName={second.draft.name} />
          <View style={styles.compareVals}>
            <View style={{ flex: 1 }}><Text style={styles.small}>{first.draft.name}</Text><Text style={styles.compareAmt}>{money(first.result.endingBalance)}</Text></View>
            <View style={{ flex: 1 }}><Text style={styles.small}>{second.draft.name}</Text><Text style={styles.compareAmt}>{money(second.result.endingBalance)}</Text></View>
          </View>
          <Text style={styles.small}>
            Difference on {prettyDate(commonDate)}: <Text style={{ fontWeight: "800", color: colors.ink }}>{money(Math.abs(valueAt(first, commonDate) - valueAt(second, commonDate)))}</Text>
          </Text>
          {first.result.endDate !== second.result.endDate && (
            <Text style={styles.warn}>These scenarios end on different dates. Their ending balances are not directly comparable. Their common timeline extends through {prettyDate(commonDate)}.</Text>
          )}
        </View>
      ) : (
        <View style={[styles.card, styles.empty, { marginTop: 12 }]}><Text style={styles.small}>Save at least two distinct projections, then select them above.</Text></View>
      )}
    </>
  );
}

function PathCard({ icon, title, text, onPress }) {
  return (
    <Pressable style={[styles.card, styles.pathCard]} onPress={onPress}>
      <View style={styles.iconTile}><Ionicons name={icon} size={22} color={colors.green} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.pathTitle}>{title}</Text>
        <Text style={styles.small}>{text}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: cardStyle,
  heading: { marginBottom: 22, marginHorizontal: 1 },
  eyebrow: { color: colors.green, fontSize: 12, fontStyle: "italic", fontFamily: "serif", marginBottom: 4 },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -1, color: colors.ink },
  segmented: { flexDirection: "row", padding: 4, borderRadius: 13, backgroundColor: "#e9e8e1", marginBottom: 18 },
  segment: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  segmentOn: { backgroundColor: colors.paper, shadowColor: "#1e2d1e", shadowOpacity: 0.08, shadowRadius: 4, elevation: 1 },
  segmentText: { fontSize: 12, fontWeight: "700", color: "#525a52" },
  start: { alignItems: "center", paddingTop: 14 },
  h2c: { fontSize: 19, fontWeight: "800", color: colors.ink, letterSpacing: -0.4, marginTop: 9 },
  startText: { maxWidth: 330, textAlign: "center", marginTop: 7, marginBottom: 16, color: colors.muted, fontSize: 12, lineHeight: 18 },
  pathCard: { flexDirection: "row", alignItems: "center", gap: 11, padding: 13, marginBottom: 10, alignSelf: "stretch" },
  iconTile: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.greenPale, alignItems: "center", justifyContent: "center" },
  pathTitle: { fontSize: 13, fontWeight: "700", color: colors.ink, marginBottom: 3 },
  small: { color: colors.muted, fontSize: 11 },
  nameRow: { flexDirection: "row", alignItems: "flex-end", gap: 10 },
  newBtn: { minHeight: 46, paddingHorizontal: 18, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, alignItems: "center", justifyContent: "center" },
  link: { color: colors.green, fontSize: 13, fontWeight: "700" },
  summaryTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  big: { fontSize: 32, fontWeight: "800", color: colors.ink, letterSpacing: -1, marginTop: 4 },
  badge: { backgroundColor: colors.greenPale, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  badgeText: { color: colors.green, fontWeight: "700", fontSize: 12 },
  error: { color: colors.red, fontSize: 12 },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 24, marginBottom: 11, marginHorizontal: 2 },
  h2: { fontSize: 19, fontWeight: "800", color: colors.ink, letterSpacing: -0.4 },
  twoCol: { flexDirection: "row", gap: 12, padding: 14 },
  presets: { flexDirection: "row", gap: 8, marginBottom: 12 },
  preset: { flex: 1, minHeight: 40, borderRadius: 11, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, alignItems: "center", justifyContent: "center" },
  presetOn: { backgroundColor: colors.greenPale, borderColor: colors.green },
  presetText: { fontSize: 12, fontWeight: "700", color: "#4f584f" },
  addRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  txRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
  txBorder: { borderTopWidth: 1, borderTopColor: colors.line },
  txName: { fontSize: 13, fontWeight: "700", color: colors.ink, marginBottom: 2 },
  amountBox: { width: 84, minHeight: 40, borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 8, textAlign: "right", fontSize: 14, fontWeight: "700", color: colors.ink, backgroundColor: colors.paper },
  disclaimer: { marginTop: 6, color: colors.muted, fontSize: 11, lineHeight: 16 },
  savedTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  savedName: { fontSize: 14, fontWeight: "700", color: colors.ink, marginBottom: 2 },
  savedAmount: { fontSize: 16, fontWeight: "800", color: colors.ink },
  savedActions: { flexDirection: "row", gap: 20, marginTop: 10 },
  empty: { padding: 20, alignItems: "center" },
  compareVals: { flexDirection: "row", gap: 12, marginVertical: 14 },
  compareAmt: { fontSize: 18, fontWeight: "800", color: colors.ink, marginTop: 2 },
  warn: { marginTop: 10, color: "#7a5a1c", fontSize: 11, lineHeight: 16 },
});
