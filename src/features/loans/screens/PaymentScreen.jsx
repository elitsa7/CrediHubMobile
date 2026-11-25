import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { usePayment } from "../hooks/usePayment";

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("bg-BG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

export default function PaymentScreen({ installmentId, amount }) {
  const router = useRouter();
  const { payInstallment, isLoading, error } = usePayment();
  const [message, setMessage] = useState("");

  const handlePayment = async () => {
    setMessage("");

    const result = await payInstallment({
      installmentId,
    });

    if (result.success) {
      router.replace({
        pathname: "/payments/success",
        params: { amount: String(amount) },
      });
      return;
    }

    if (result.canceled) {
      setMessage("Плащането беше отказано.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Плащане на вноска</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Сума за плащане</Text>
          <Text style={styles.amount}>{formatMoney(amount)}</Text>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}

        <Pressable
          style={[styles.button, isLoading && styles.disabledButton]}
          onPress={handlePayment}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Продължи към плащане</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          disabled={isLoading}
        >
          <Text style={styles.backText}>Назад</Text>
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
    padding: 24,
    gap: 20,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#233D8B",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 20,
    gap: 12,
  },
  label: {
    color: "#64748B",
    fontSize: 14,
  },
  amount: {
    color: "#233D8B",
    fontSize: 32,
    fontWeight: "800",
  },
  button: {
    backgroundColor: "#233D8B",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
  backButton: {
    alignItems: "center",
    padding: 12,
  },
  backText: {
    color: "#233D8B",
    fontWeight: "700",
  },
  error: {
    color: "#B91C1C",
    fontSize: 13,
  },
  message: {
    color: "#64748B",
    fontSize: 13,
  },
});
