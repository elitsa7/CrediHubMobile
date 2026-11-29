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
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("bg-BG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

export default function PaymentScreen({ installmentId, amount }) {
  const {
    isSmallPhone,
    horizontalPadding,
    contentMaxWidth,
    moderateScale,
    cardPadding,
  } = useResponsive();

  const styles = createStyles({
    isSmallPhone,
    horizontalPadding,
    contentMaxWidth,
    moderateScale,
    cardPadding,
  });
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

const createStyles = ({
  isSmallPhone,
  horizontalPadding,
  contentMaxWidth,
  moderateScale,
  cardPadding,
}) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },
    content: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: horizontalPadding,
      paddingVertical: SPACING.xxl,
      gap: SPACING.lg,
      width: "100%",
      maxWidth: contentMaxWidth,
      alignSelf: "center",
    },
    iconContainer: {
      marginBottom: SPACING.sm,
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 23 : 26),
      fontWeight: "800",
      color: COLORS.primary,
      textAlign: "center",
    },
    description: {
      fontSize: moderateScale(15),
      color: COLORS.textSecondary,
      textAlign: "center",
    },
    card: {
      width: "100%",
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      alignItems: "center",
      gap: SPACING.md,
      marginVertical: SPACING.md,
      ...SHADOWS.card,
    },
    label: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(14),
    },
    amount: {
      fontSize: moderateScale(isSmallPhone ? 27 : 30),
      fontWeight: "800",
      color: COLORS.primary,
    },
    testLabel: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(12),
    },
    button: {
      width: "100%",
      backgroundColor: COLORS.primary,
      padding: SPACING.lg,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
      minHeight: moderateScale(54),
      ...SHADOWS.button,
    },
    buttonText: {
      color: COLORS.surface,
      fontWeight: "700",
      fontSize: moderateScale(15),
    },
  });
