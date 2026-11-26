// Harvest Transactions screen (placeholder, not linked from the menu yet)
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/theme";

export default function TransactionsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transactions</Text>
      <Text style={styles.body}>Your transactions will appear here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.background },
  title: { fontSize: 24, fontWeight: "700", color: colors.green, marginBottom: 8 },
  body: { fontSize: 16, color: colors.muted, textAlign: "center" },
});
