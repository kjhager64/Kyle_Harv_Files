// Small form building blocks shared by the sheets and the forecast editor.
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../constants/theme";

export function Field({ label, style, ...props }) {
  return (
    <View style={[styles.field, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput style={styles.input} placeholderTextColor="#9a9f98" {...props} />
    </View>
  );
}

// Number box that lets you type "7." or clear it without fighting you.
export function NumberInput({ value, onChange, label, style, inputStyle, ...props }) {
  const [text, setText] = useState(String(value));
  useEffect(() => {
    if (Number(text) !== value) setText(String(value));
  }, [value]);
  return (
    <View style={[styles.field, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, inputStyle]}
        keyboardType="decimal-pad"
        value={text}
        onChangeText={(t) => {
          setText(t);
          const n = t.trim() === "" ? NaN : Number(t);
          if (Number.isFinite(n)) onChange(n);
        }}
        {...props}
      />
    </View>
  );
}

// Pick-one list shown as tappable chips (used instead of a dropdown).
export function Chips({ label, options, value, onChange }) {
  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.chips}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.chip, on && styles.chipOn]}>
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const ErrorText = ({ children }) => (children ? <Text style={styles.error}>{children}</Text> : null);
export const HelpText = ({ children }) => <Text style={styles.help}>{children}</Text>;

export function Button({ title, onPress, kind = "primary", disabled, icon }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.btn, styles[kind], disabled && { opacity: 0.5 }]}>
      {icon}
      <Text style={[styles.btnText, kind !== "primary" && kind !== "danger" && { color: colors.green }, kind === "danger" && { color: "#fff" }]}>{title}</Text>
    </Pressable>
  );
}

export const TYPE_OPTIONS = ["income", "expense", "deposit", "withdrawal", "debt-payment", "transfer"].map((t) => ({ value: t, label: t.replace("-", " ") }));
export const RECURRENCE_OPTIONS = [
  { value: "once", label: "One time" }, { value: "weekly", label: "Weekly" }, { value: "biweekly", label: "Biweekly" },
  { value: "monthly", label: "Monthly" }, { value: "annual", label: "Annual" },
];
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00:00Z`).getTime());

const styles = StyleSheet.create({
  field: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "700", color: "#3e4c3f", marginBottom: 6 },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.paper, paddingHorizontal: 12, fontSize: 15, color: colors.ink, fontWeight: "600" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingVertical: 9, paddingHorizontal: 13, borderRadius: 11, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper },
  chipOn: { backgroundColor: colors.greenPale, borderColor: colors.green },
  chipText: { fontSize: 13, fontWeight: "600", color: "#4f584f", textTransform: "capitalize" },
  chipTextOn: { color: colors.greenDark },
  error: { color: colors.red, fontSize: 12, marginBottom: 10 },
  help: { color: colors.muted, fontSize: 12, lineHeight: 17, marginBottom: 14 },
  btn: { minHeight: 48, borderRadius: 13, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4, marginBottom: 8, borderWidth: 1 },
  primary: { backgroundColor: colors.green, borderColor: colors.green },
  secondary: { backgroundColor: colors.greenPale, borderColor: "#cadac3" },
  danger: { backgroundColor: colors.red, borderColor: colors.red },
  link: { borderColor: "transparent", backgroundColor: "transparent" },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
