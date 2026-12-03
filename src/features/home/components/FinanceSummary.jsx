import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function FinanceSummary({ loans = [], isLoading, error }) {
  const router = useRouter();

  const { isSmallPhone, isTablet, cardPadding, moderateScale } =
    useResponsive();

  const styles = createStyles({
    isSmallPhone,
    isTablet,
    cardPadding,
    moderateScale,
  });

  const activeLoansList = loans.filter((loan) => loan.status === "active");

  const activeLoans = activeLoansList.length;

  const totalDebt = activeLoansList.reduce((sum, loan) => {
    const installments = loan.installments ?? [];

    const remaining = installments.reduce((loanSum, installment) => {
      const total = Number(installment.total_amount) || 0;
      const paid = Number(installment.paid_amount) || 0;

      return loanSum + Math.max(0, total - paid);
    }, 0);

    return sum + remaining;
  }, 0);

  const formattedDebt = totalDebt.toLocaleString("bg-BG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <View style={styles.container}>
      <View style={styles.cardsContainer}>
        <Pressable
          style={styles.financeCard}
          onPress={() => router.push("/loans")}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="business-outline" size={22} color="#233D8B" />
          </View>

          <Text style={styles.cardLabel}>Активни кредити</Text>

          {isLoading ? (
            <ActivityIndicator color="#233D8B" />
          ) : error ? (
            <Text style={styles.error}>—</Text>
          ) : (
            <Text style={styles.value}>{activeLoans}</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.financeCard}
          onPress={() => router.push("/loans")}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="wallet-outline" size={22} color="#233D8B" />
          </View>

          <Text style={styles.cardLabel}>Общо задължение</Text>

          {isLoading ? (
            <ActivityIndicator color="#233D8B" />
          ) : error ? (
            <Text style={styles.error}>—</Text>
          ) : (
            <Text style={styles.value}>{formattedDebt} €</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const createStyles = ({ isSmallPhone, isTablet, cardPadding, moderateScale }) =>
  StyleSheet.create({
    container: {
      marginTop: isSmallPhone ? SPACING.sm : SPACING.lg,
    },
    cardsContainer: {
      flexDirection: isSmallPhone ? "column" : "row",
      flexWrap: "wrap",
      gap: 10,
    },
    financeCard: {
      flex: isSmallPhone ? undefined : 1,
      width: isSmallPhone ? "100%" : undefined,
      minWidth: isTablet ? 220 : 0,
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.lg,
      padding: cardPadding,
      minHeight: isSmallPhone ? 130 : 145,
      justifyContent: "space-between",
      ...SHADOWS.card,
    },
    iconContainer: {
      width: 42,
      height: 42,
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: SPACING.md,
    },
    cardLabel: {
      fontSize: moderateScale(13),
      fontWeight: "600",
      color: COLORS.textSecondary,
      marginBottom: SPACING.sm,
    },
    value: {
      fontSize: moderateScale(23),
      fontWeight: "800",
      color: COLORS.primary,
      flexShrink: 1,
    },
    error: {
      fontSize: moderateScale(22),
      fontWeight: "700",
      color: COLORS.danger,
    },
  });
