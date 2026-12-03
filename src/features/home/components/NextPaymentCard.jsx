import { Ionicons } from "@expo/vector-icons";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("bg-BG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

const formatDate = (date) => {
  if (!date) return "Няма зададен падеж";

  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
};

export default function NextPaymentCard({ loans = [], isLoading, error }) {
  const { isSmallPhone, cardPadding, moderateScale, sectionGap } =
    useResponsive();

  const styles = createStyles({
    isSmallPhone,
    cardPadding,
    moderateScale,
    sectionGap,
  });

  const nextInstallments = loans
    .filter((loan) => loan.status === "active")
    .flatMap((loan) =>
      (loan.installments ?? [])
        .filter((installment) => installment.status !== "paid")
        .map((installment) => ({
          ...installment,
          loanName: loan.name,
        })),
    )
    .sort((a, b) => {
      const dateComparison = (a.due_date || "").localeCompare(b.due_date || "");

      if (dateComparison !== 0) return dateComparison;

      return Number(a.installment_number) - Number(b.installment_number);
    });

  const nextInstallment = nextInstallments[0];

  const installmentAmount = Number(nextInstallment?.total_amount || 0);

  const isOverdue =
    nextInstallment?.status === "overdue" ||
    (nextInstallment?.due_date &&
      new Date(`${nextInstallment.due_date}T00:00:00`) <
        new Date(new Date().toDateString()));

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#233D8B" />
        <Text style={styles.infoText}>Зареждане на следващата вноска...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Ionicons name="alert-circle-outline" size={28} color="#DC2626" />
        <Text style={styles.infoText}>
          Не успяхме да заредим следващата вноска.
        </Text>
      </View>
    );
  }

  if (!nextInstallment) {
    return (
      <View style={[styles.container, styles.center]}>
        <Ionicons name="checkmark-circle-outline" size={42} color="#176B45" />
        <Text style={styles.label}>НЯМА ПРЕДСТОЯЩИ ПЛАЩАНИЯ</Text>
        <Text style={styles.subtitle}>Всички активни вноски са изплатени.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.header}>
          <Text style={styles.label}>СЛЕДВАЩА ВНОСКА</Text>

          <Text style={styles.subtitle}>
            {nextInstallment.loanName || "Потребителски кредит"}
          </Text>
        </View>

        <View style={[styles.statusBadge, isOverdue && styles.overdueBadge]}>
          <Text style={[styles.statusText, isOverdue && styles.overdueText]}>
            {isOverdue ? "ПРОСРОЧЕНА" : "ПРЕДСТОЯЩА"}
          </Text>
        </View>
      </View>

      <View style={styles.amountContainer}>
        <Text style={styles.amountLabel}>Сума на вноската</Text>
        <Text style={styles.amount}>{formatMoney(installmentAmount)}</Text>
      </View>

      <View style={styles.paymentInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={18} color="#64748B" />
          <Text style={styles.infoText}>
            Дата на плащане: {formatDate(nextInstallment.due_date)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const createStyles = ({
  isSmallPhone,
  cardPadding,
  moderateScale,
  sectionGap,
}) =>
  StyleSheet.create({
    container: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.lg,
      padding: cardPadding,
      marginTop: isSmallPhone ? SPACING.sm : SPACING.lg,
      ...SHADOWS.card,
    },
    center: {
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.md,
      minHeight: 150,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: SPACING.sm,
      marginBottom: SPACING.xl,
    },
    header: {
      flex: 1,
      gap: SPACING.xs,
    },
    label: {
      fontSize: moderateScale(isSmallPhone ? 12 : 13),
      fontWeight: "700",
      color: COLORS.textSecondary,
      letterSpacing: 0.7,
    },
    subtitle: {
      fontSize: moderateScale(15),
      color: COLORS.primary,
      fontWeight: "700",
    },
    statusBadge: {
      alignSelf: "flex-start",
      backgroundColor: "#FEF3C7",
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderRadius: RADIUS.full,
    },
    statusText: {
      fontSize: moderateScale(10),
      fontWeight: "700",
      color: "#92400E",
    },
    overdueBadge: {
      backgroundColor: "#FEE2E2",
    },
    overdueText: {
      color: COLORS.danger,
    },
    amountContainer: {
      marginBottom: SPACING.lg,
    },
    amountLabel: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
      marginBottom: SPACING.xs,
    },
    amount: {
      fontSize: moderateScale(isSmallPhone ? 29 : 34),
      fontWeight: "800",
      color: COLORS.primary,
    },
    paymentInfo: {
      marginBottom: 0,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    infoText: {
      fontSize: moderateScale(isSmallPhone ? 12 : 14),
      color: COLORS.textSecondary,
      flexShrink: 1,
    },
  });
