import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("bg-BG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

export default function PaymentSuccessScreen() {
  const router = useRouter();
  const { amount } = useLocalSearchParams();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="checkmark-circle" size={90} color="#16A34A" />
        </View>

        <Text style={styles.title}>Плащането е успешно!</Text>

        <Text style={styles.description}>
          Твоето плащане беше изпратено успешно.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Платена сума</Text>
          <Text style={styles.amount}>{formatMoney(amount)}</Text>
        </View>

        <Pressable
          style={styles.button}
          onPress={() => router.replace("/loans")}
        >
          <Text style={styles.buttonText}>Към моите кредити</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#BAC8E0",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 18,
  },
  iconContainer: {
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#233D8B",
    textAlign: "center",
  },
  description: {
    fontSize: 15,
    color: "#64748B",
    textAlign: "center",
  },
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 10,
    marginVertical: 12,
  },
  label: {
    color: "#64748B",
    fontSize: 14,
  },
  amount: {
    fontSize: 30,
    fontWeight: "800",
    color: "#233D8B",
  },
  testLabel: {
    color: "#64748B",
    fontSize: 12,
  },
  button: {
    width: "100%",
    backgroundColor: "#233D8B",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
});
