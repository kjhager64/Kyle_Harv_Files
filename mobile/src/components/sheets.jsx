// The popup forms from the prototype: create bucket, record bucket activity,
// dig up (remove) bucket, schedule activity, add hypothetical projection activity.
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Sheet from "./Sheet";
import Botanical from "./Botanical";
import { Button, Chips, ErrorText, Field, HelpText, isDate, RECURRENCE_OPTIONS, TYPE_OPTIONS } from "./Form";
import { colors } from "../constants/theme";
import { bucketProgress, uid } from "../utils/finance";
import { money } from "../utils/format";

/* ---------- Create bucket ---------- */
export function CreateBucketSheet({ close, save }) {
  const [advanced, setAdvanced] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ type: "savings", name: "", target: "", balance: "", date: "", rate: "", recurring: "" });
  const set = (patch) => setForm({ ...form, ...patch });
  const savings = form.type === "savings";

  const submit = () => {
    const target = Number(form.target);
    const balance = Number(form.balance === "" ? 0 : form.balance);
    if (!form.name.trim() || !Number.isFinite(target) || target <= 0 || !Number.isFinite(balance) || balance < 0) {
      return setError("Enter a name, a positive reference amount, and a nonnegative current amount.");
    }
    if (form.date && !isDate(form.date)) return setError("Target date must look like 2027-12-31.");
    save({ ...form, balance: String(balance) });
  };

  return (
    <Sheet title="Create Bucket" close={close}>
      <Text style={styles.label}>Goal type</Text>
      <View style={styles.typeRow}>
        {[
          { v: "savings", icon: "leaf-outline", title: "Savings goal", sub: "Grow funds over time" },
          { v: "payoff", icon: "receipt-outline", title: "Payoff goal", sub: "Reduce outstanding debt" },
        ].map((o) => (
          <Pressable key={o.v} onPress={() => set({ type: o.v })} style={[styles.typeCard, form.type === o.v && styles.typeOn]}>
            <Ionicons name={o.icon} size={22} color={colors.green} />
            <Text style={styles.typeTitle}>{o.title}</Text>
            <Text style={styles.typeSub}>{o.sub}</Text>
          </Pressable>
        ))}
      </View>
      <Field label="Bucket name" value={form.name} onChangeText={(t) => set({ name: t })} placeholder={savings ? "e.g. New car" : "e.g. Student loan"} />
      <Field label={savings ? "Savings target" : "Debt starting reference"} value={form.target} onChangeText={(t) => set({ target: t })} keyboardType="decimal-pad" placeholder="0.00" />
      <Field label={savings ? "Current saved amount" : "Current outstanding principal"} value={form.balance} onChangeText={(t) => set({ balance: t })} keyboardType="decimal-pad" placeholder="0.00" />
      <Pressable onPress={() => setAdvanced(!advanced)} style={styles.disclosure}>
        <Text style={styles.disclosureText}>{advanced ? "Hide" : "Add"} optional financial details</Text>
        <Ionicons name={advanced ? "chevron-down" : "chevron-forward"} size={16} color={colors.green} />
      </Pressable>
      {advanced && (
        <View>
          <Field label="Target date (YYYY-MM-DD)" value={form.date} onChangeText={(t) => set({ date: t })} placeholder="2027-12-31" autoCapitalize="none" />
          <Field label="Recurring monthly amount" value={form.recurring} onChangeText={(t) => set({ recurring: t })} keyboardType="decimal-pad" />
          {!savings && <Field label="Interest rate (APR %)" value={form.rate} onChangeText={(t) => set({ rate: t })} keyboardType="decimal-pad" />}
        </View>
      )}
      <HelpText>Harvest automatically assigns a {savings ? "growing plant" : "prunable payoff tree"}.</HelpText>
      <ErrorText>{error}</ErrorText>
      <Button title={`Create ${savings ? "Savings" : "Payoff"} Bucket`} onPress={submit} />
    </Sheet>
  );
}

/* ---------- Record bucket activity ---------- */
// confirm(kind, amount, note, fundingBucketId) must return an error string or null.
export function BucketTransactionSheet({ bucket, buckets, close, confirm }) {
  const options = bucket.type === "savings" ? ["deposit", "withdrawal"] : ["principal-payment", "interest-fee", "debt-increase"];
  const [kind, setKind] = useState(options[0]);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [fundingId, setFundingId] = useState("");
  const [error, setError] = useState("");
  const savingsBuckets = buckets.filter((b) => b.type === "savings");

  const submit = () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return setError("Enter an amount greater than zero.");
    if ((kind === "withdrawal" || kind === "principal-payment") && value > bucket.balance) return setError(`Amount cannot exceed ${money(bucket.balance)}.`);
    const funding = savingsBuckets.find((b) => b.id === fundingId);
    if (kind === "principal-payment" && funding && value > funding.balance) return setError(`${funding.name} only has ${money(funding.balance)} tracked.`);
    const problem = confirm(kind, value, note.trim() || kind.replace("-", " "), kind === "principal-payment" ? fundingId || undefined : undefined);
    if (problem) setError(problem);
  };

  return (
    <Sheet title={bucket.type === "savings" ? "Record transaction" : "Record debt activity"} close={close}>
      <Chips label="Activity type" options={options.map((o) => ({ value: o, label: o.replace("-", " ") }))} value={kind} onChange={setKind} />
      {kind === "principal-payment" && (
        <>
          <HelpText>Only principal reduction updates payoff progress. Choose tracked savings only when those recorded funds pay this debt.</HelpText>
          <Chips
            label="Funding source"
            value={fundingId}
            onChange={setFundingId}
            options={[{ value: "", label: "External / not tracked" }, ...savingsBuckets.map((b) => ({ value: b.id, label: `${b.name} · ${money(b.balance)}` }))]}
          />
        </>
      )}
      {kind === "interest-fee" && <HelpText>Interest and fees are recorded in history but do not reduce outstanding principal or payoff progress.</HelpText>}
      <Field label="Amount" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" />
      <Field label="Note" value={note} onChangeText={setNote} placeholder="Optional description" />
      <ErrorText>{error}</ErrorText>
      <Button title="Record activity" onPress={submit} />
    </Sheet>
  );
}

/* ---------- Dig up (remove) bucket ---------- */
export function RemoveBucketSheet({ bucket, close, confirm }) {
  return (
    <Sheet title="Dig up bucket?" close={close}>
      <View style={{ alignItems: "center" }}>
        <Botanical type={bucket.type} progress={bucketProgress(bucket)} size={90} />
        <Text style={styles.confirmText}>Remove <Text style={{ fontWeight: "800" }}>{bucket.name}</Text> from your garden?</Text>
      </View>
      <View style={styles.warning}>
        <Text style={styles.warningText}>
          This removes its Harvest record and history. It does not spend, transfer, repay, or change any real-world funds or debt. The recorded balance is {money(bucket.balance)}.
        </Text>
      </View>
      <Button kind="danger" title="Dig up bucket" onPress={confirm} />
      <Button kind="secondary" title="Keep bucket" onPress={close} />
    </Sheet>
  );
}

/* ---------- Schedule / edit calendar activity ---------- */
export function ScheduleSheet({ activity, buckets, defaultDate, close, save, remove }) {
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: activity?.name ?? "",
    type: activity?.type ?? "expense",
    amount: String(activity?.amount ?? ""),
    date: activity?.date ?? defaultDate ?? "",
    recurrence: activity?.recurrence ?? "once",
    bucketId: activity?.bucketId ?? "",
  });
  const set = (patch) => setForm({ ...form, ...patch });
  const needsBucket = ["deposit", "withdrawal", "debt-payment", "transfer"].includes(form.type);

  const submit = () => {
    if (!form.name.trim() || !isDate(form.date) || !(Number(form.amount) > 0)) return setError("Enter a name, positive amount, and a date like 2026-06-01.");
    save(form);
  };

  return (
    <Sheet title={activity ? "Edit scheduled activity" : "Schedule activity"} close={close}>
      <Field label="Name" value={form.name} onChangeText={(t) => set({ name: t })} />
      <Chips label="Type" options={TYPE_OPTIONS} value={form.type} onChange={(v) => set({ type: v })} />
      <Field label="Amount" value={form.amount} onChangeText={(t) => set({ amount: t })} keyboardType="decimal-pad" />
      <Field label="Date (YYYY-MM-DD)" value={form.date} onChangeText={(t) => set({ date: t })} placeholder="2026-06-01" autoCapitalize="none" />
      <Chips label="Recurrence" options={RECURRENCE_OPTIONS} value={form.recurrence} onChange={(v) => set({ recurrence: v })} />
      {needsBucket && (
        <Chips label="Associated bucket" value={form.bucketId} onChange={(v) => set({ bucketId: v })} options={[{ value: "", label: "None" }, ...buckets.map((b) => ({ value: b.id, label: b.name }))]} />
      )}
      <ErrorText>{error}</ErrorText>
      <Button title={activity ? "Save changes" : "Schedule activity"} onPress={submit} />
      {activity && <Button kind="link" title="Delete scheduled activity" onPress={remove} />}
    </Sheet>
  );
}

/* ---------- Hypothetical activity inside a projection ---------- */
export function ProjectionTransactionSheet({ close, save }) {
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", type: "expense", amount: "", date: new Date().toISOString().slice(0, 10), recurrence: "monthly" });
  const set = (patch) => setForm({ ...form, ...patch });

  const submit = () => {
    const amount = Number(form.amount);
    if (!form.name.trim() || !(amount > 0) || !isDate(form.date)) return setError("Enter a name, positive amount, and a date like 2026-06-01.");
    save({ id: uid("hypothetical"), name: form.name.trim(), type: form.type, amount, date: form.date, recurrence: form.recurrence, enabled: true });
  };

  return (
    <Sheet title="Add hypothetical activity" close={close}>
      <Field label="Name" value={form.name} onChangeText={(t) => set({ name: t })} />
      <Chips label="Type" options={TYPE_OPTIONS} value={form.type} onChange={(v) => set({ type: v })} />
      <Field label="Amount" value={form.amount} onChangeText={(t) => set({ amount: t })} keyboardType="decimal-pad" />
      <Field label="First date (YYYY-MM-DD)" value={form.date} onChangeText={(t) => set({ date: t })} autoCapitalize="none" />
      <Chips label="Recurrence" options={RECURRENCE_OPTIONS} value={form.recurrence} onChange={(v) => set({ recurrence: v })} />
      <HelpText>Hypothetical changes stay inside this projection.</HelpText>
      <ErrorText>{error}</ErrorText>
      <Button title="Add to projection" onPress={submit} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: "700", color: "#3e4c3f", marginBottom: 6 },
  typeRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  typeCard: { flex: 1, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, gap: 3 },
  typeOn: { borderColor: colors.green, backgroundColor: colors.greenPale },
  typeTitle: { fontSize: 13, fontWeight: "700", color: colors.ink, marginTop: 4 },
  typeSub: { fontSize: 11, color: colors.muted },
  disclosure: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 8, marginBottom: 8 },
  disclosureText: { color: colors.green, fontWeight: "700", fontSize: 13 },
  confirmText: { marginTop: 10, fontSize: 15, color: colors.ink, textAlign: "center" },
  warning: { marginVertical: 14, padding: 12, borderRadius: 12, backgroundColor: "#f6e9e5", borderWidth: 1, borderColor: "#e5c5bc" },
  warningText: { color: "#7a352c", fontSize: 12, lineHeight: 17 },
});
