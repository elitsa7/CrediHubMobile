import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("bg-BG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

export default function PaymentSuccessScreen() {
  const styles = createStyles();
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

const createStyles = () =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },
    content: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: SPACING.xxl,
      gap: SPACING.lg,
      width: "100%",
      maxWidth: 560,
      alignSelf: "center",
    },
    iconContainer: {
      marginBottom: SPACING.sm,
    },
    title: {
      fontSize: 26,
      fontWeight: "800",
      color: COLORS.primary,
      textAlign: "center",
    },
    description: {
      fontSize: 15,
      color: COLORS.textSecondary,
      textAlign: "center",
    },
    card: {
      width: "100%",
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      padding: SPACING.xxl,
      alignItems: "center",
      gap: SPACING.md,
      marginVertical: SPACING.md,
      ...SHADOWS.card,
    },
    label: {
      color: COLORS.textSecondary,
      fontSize: 14,
    },
    amount: {
      fontSize: 30,
      fontWeight: "800",
      color: COLORS.primary,
    },
    testLabel: {
      color: COLORS.textSecondary,
      fontSize: 12,
    },
    button: {
      width: "100%",
      backgroundColor: COLORS.primary,
      padding: SPACING.lg,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 54,
      ...SHADOWS.button,
    },
    buttonText: {
      color: COLORS.surface,
      fontWeight: "700",
      fontSize: 15,
    },
  });
