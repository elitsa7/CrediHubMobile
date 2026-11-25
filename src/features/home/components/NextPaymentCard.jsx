import { Ionicons } from "@expo/vector-icons";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useResponsive } from "../../../utils/responsive";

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
        .filter(
          (installment) =>
            installment.status !== "paid" &&
            Number(installment.total_amount) >
              Number(installment.paid_amount || 0),
        )
        .map((installment) => ({
          ...installment,
          loanName: loan.name,
        })),
    )
    .sort((a, b) => {
      const dateComparison = a.due_date.localeCompare(b.due_date);

      if (dateComparison !== 0) return dateComparison;

      return Number(a.installment_number) - Number(b.installment_number);
    });

  const nextInstallment = nextInstallments[0];

  const totalAmount = Number(nextInstallment?.total_amount || 0);
  const paidAmount = Number(nextInstallment?.paid_amount || 0);
  const remainingAmount = Math.max(0, totalAmount - paidAmount);

  const progress =
    totalAmount > 0 ? Math.min((paidAmount / totalAmount) * 100, 100) : 0;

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
      <View style={styles.header}>
        <Text style={styles.label}>СЛЕДВАЩА ВНОСКА</Text>
        <Text style={styles.subtitle}>
          {nextInstallment.loanName || "Потребителски кредит"}
        </Text>
      </View>

      <View style={[styles.statusBadge, isOverdue && styles.overdueBadge]}>
        <Text style={[styles.statusText, isOverdue && styles.overdueText]}>
          {isOverdue ? "ПРОСРОЧЕНА" : "ПРЕДСТОЯЩО"}
        </Text>
      </View>

      <View style={styles.amountContainer}>
        <Text style={styles.amountLabel}>Оставаща сума за плащане</Text>
        <Text style={styles.amount}>{formatMoney(remainingAmount)}</Text>
      </View>

      <View style={styles.paymentInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={18} color="#64748b" />
          <Text style={styles.infoText}>
            Дата на плащане: {formatDate(nextInstallment.due_date)}
          </Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Погасена част</Text>
          <Text style={styles.progressPercentage}>{progress.toFixed(0)}%</Text>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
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
      backgroundColor: "#FFFFFF",
      borderRadius: 20,
      padding: cardPadding,
      marginTop: sectionGap,
    },
    center: {
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      minHeight: 150,
    },
    header: {
      flexDirection: "column",
      alignItems: "flex-start",
      gap: 5,
      marginBottom: 18,
    },
    label: {
      fontSize: moderateScale(isSmallPhone ? 12 : 13),
      fontWeight: "700",
      color: "#64748b",
      letterSpacing: 1,
    },
    subtitle: {
      fontSize: moderateScale(isSmallPhone ? 13 : 14),
      color: "#10285C",
      marginTop: 4,
      fontWeight: "600",
    },
    statusBadge: {
      alignSelf: "flex-start",
      backgroundColor: "#FEF3C7",
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      marginBottom: 16,
    },
    statusText: {
      fontSize: moderateScale(11),
      fontWeight: "600",
      color: "#92400E",
    },
    overdueBadge: {
      backgroundColor: "#FEE2E2",
    },
    overdueText: {
      color: "#B91C1C",
    },
    amountContainer: {
      marginBottom: 18,
    },
    amountLabel: {
      fontSize: moderateScale(13),
      color: "#64748b",
      marginBottom: 6,
    },
    amount: {
      fontSize: moderateScale(isSmallPhone ? 28 : 34),
      fontWeight: "700",
      color: "#10285C",
    },
    paymentInfo: {
      gap: 12,
      marginBottom: 20,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      flexWrap: "wrap",
    },
    infoText: {
      fontSize: moderateScale(isSmallPhone ? 12 : 14),
      color: "#475569",
      flexShrink: 1,
    },
    progressContainer: {
      marginTop: 4,
    },
    progressHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    progressLabel: {
      fontSize: moderateScale(13),
      fontWeight: "600",
      color: "#475569",
    },
    progressPercentage: {
      fontSize: moderateScale(13),
      fontWeight: "700",
      color: "#10285C",
    },
    progressBar: {
      height: 8,
      backgroundColor: "#E2E8F0",
      borderRadius: 10,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      backgroundColor: "#3159A5",
      borderRadius: 10,
    },
  });
