import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useLoanDetails } from "../hooks/useLoanDetails";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("bg-BG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

const formatDate = (date) => {
  if (!date) return "";

  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
};

const statusLabels = {
  pending: "Предстояща",
  paid: "Платена",
  overdue: "Просрочена",
};

export default function LoanDetailsScreen({ loanId }) {
  const router = useRouter();
  const { loan, isLoading, error } = useLoanDetails(loanId);
  const [showAllInstallments, setShowAllInstallments] = useState(false);

  const { horizontalPadding, cardPadding, moderateScale, sectionGap } =
    useResponsive();

  const styles = createStyles({
    horizontalPadding,
    cardPadding,
    moderateScale,
    sectionGap,
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#233D8B" />
          <Text>Зареждане на кредита...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !loan) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={42} color="#DC2626" />
          <Text style={styles.errorText}>
            {error || "Кредитът не е намерен."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const installments = loan.installments || [];

  const totalDebt = installments.reduce(
    (sum, item) => sum + Number(item.total_amount || 0),
    0,
  );

  const totalPaid = installments
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + Number(item.total_amount || 0), 0);

  const remainingAmount = Math.max(0, totalDebt - totalPaid);

  const progress =
    totalDebt > 0 ? Math.min((totalPaid / totalDebt) * 100, 100) : 0;

  const paidInstallments = installments.filter(
    (item) => item.status === "paid",
  ).length;

  const remainingInstallments = installments.filter(
    (item) => item.status !== "paid",
  );

  const nextInstallment = remainingInstallments[0];

  const visibleInstallments = showAllInstallments
    ? installments
    : nextInstallment
      ? [nextInstallment]
      : [];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={30} color={COLORS.primary} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.title}>Детайли за кредита</Text>
            <Text style={styles.subtitle}>
              {loan.name || "Потребителски кредит"}
            </Text>
          </View>
        </View>

        <View style={styles.loanCard}>
          <Text style={styles.cardLabel}>Размер на кредита</Text>

          <Text style={styles.amount}>
            {formatMoney(loan.principal_amount)}
          </Text>

          <View style={styles.loanDetails}>
            <View style={styles.detailItem}>
              <Text style={styles.cardLabel}>Годишна лихва</Text>
              <Text style={styles.detailValue}>
                {loan.annual_interest_rate}%
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Text style={styles.cardLabel}>Срок</Text>
              <Text style={styles.detailValue}>{loan.term_months} месеца</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Погасителен прогрес</Text>

          <View style={styles.amountRow}>
            <Text style={styles.cardLabel}>Общо платено</Text>
            <Text style={styles.paidAmount}>{formatMoney(totalPaid)}</Text>
          </View>

          <View style={styles.progressBackground}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>

          <Text style={styles.progressText}>
            {progress.toFixed(1)}% погасени
          </Text>

          <View style={styles.remainingBox}>
            <Text style={styles.cardLabel}>Оставащо задължение</Text>
            <Text style={styles.remainingAmount}>
              {formatMoney(remainingAmount)}
            </Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{paidInstallments}</Text>
              <Text style={styles.statLabel}>Платени вноски</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {remainingInstallments.length}
              </Text>
              <Text style={styles.statLabel}>Оставащи вноски</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Погасителен план</Text>

          {installments.length === 0 ? (
            <Text style={styles.emptyText}>
              Все още няма генерирани вноски.
            </Text>
          ) : (
            <>
              {nextInstallment && !showAllInstallments && (
                <Text style={styles.nextLabel}>Следваща вноска</Text>
              )}

              {visibleInstallments.map((item) => (
                <View key={item.id} style={styles.installmentRow}>
                  <View style={styles.installmentInfo}>
                    <Text style={styles.installmentTitle}>
                      Вноска №{item.installment_number}
                    </Text>

                    <Text style={styles.installmentDate}>
                      Падеж: {formatDate(item.due_date)}
                    </Text>

                    <Text
                      style={[
                        styles.status,
                        item.status === "paid" && styles.paidStatus,
                        item.status === "overdue" && styles.overdueStatus,
                      ]}
                    >
                      {statusLabels[item.status] || item.status}
                    </Text>
                  </View>

                  <View style={styles.installmentRight}>
                    <Text style={styles.installmentAmount}>
                      {formatMoney(item.total_amount)}
                    </Text>

                    {item.status !== "paid" && (
                      <Pressable
                        style={styles.payButton}
                        onPress={() =>
                          router.push({
                            pathname: "/payments/[installmentId]",
                            params: {
                              installmentId: item.id,
                              amount: String(Number(item.total_amount)),
                            },
                          })
                        }
                      >
                        <Text style={styles.payButtonText}>Плати вноската</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              ))}

              {installments.length > 1 && (
                <Pressable
                  style={styles.scheduleButton}
                  onPress={() =>
                    setShowAllInstallments((previous) => !previous)
                  }
                >
                  <Text style={styles.scheduleButtonText}>
                    {showAllInstallments
                      ? "Скрий погасителния план"
                      : "Виж целия погасителен план"}
                  </Text>

                  <Ionicons
                    name={showAllInstallments ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#233D8B"
                  />
                </Pressable>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({
  horizontalPadding,
  cardPadding,
  moderateScale,
  sectionGap,
}) =>
  StyleSheet.create({
    container: {
      flex: 1,
      width: "100%",
      backgroundColor: COLORS.background,
    },
    scrollView: {
      flex: 1,
      width: "100%",
    },
    scrollContent: {
      width: "100%",
      paddingHorizontal: horizontalPadding,
      paddingTop: moderateScale(SPACING.md),
      paddingBottom: 0,
      gap: SPACING.md,
    },
    header: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: SPACING.md,
    },
    backButton: {
      width: 30,
      height: 60,
      alignItems: "center",
      justifyContent: "center",
      ...SHADOWS.card,
    },
    headerText: {
      flex: 1,
      gap: SPACING.xs,
    },
    title: {
      fontSize: moderateScale(27),
      fontWeight: "800",
      color: COLORS.primary,
    },
    subtitle: {
      fontSize: moderateScale(16),
      color: COLORS.textSecondary,
    },
    loanCard: {
      backgroundColor: COLORS.primary,
      borderRadius: RADIUS.xl,
      padding: SPACING.xxl,
      gap: SPACING.lg,
      ...SHADOWS.card,
    },
    card: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.lg,
      padding: SPACING.lg,
      gap: SPACING.lg,
      ...SHADOWS.card,
    },
    cardLabel: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
      fontWeight: "500",
    },
    amount: {
      fontSize: moderateScale(29),
      fontWeight: "800",
      color: COLORS.surface,
    },
    loanDetails: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: SPACING.xl,
      marginTop: SPACING.sm,
    },
    detailItem: {
      flex: 1,
      minWidth: 110,
      gap: SPACING.xs,
    },
    detailValue: {
      fontSize: moderateScale(16),
      fontWeight: "700",
      color: COLORS.surface,
    },
    sectionTitle: {
      fontSize: moderateScale(18),
      fontWeight: "800",
      color: COLORS.primary,
    },
    amountRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: SPACING.sm,
    },
    paidAmount: {
      fontSize: moderateScale(15),
      fontWeight: "700",
      color: COLORS.success,
    },
    progressBackground: {
      height: 10,
      backgroundColor: COLORS.surfaceSecondary,
      borderRadius: RADIUS.full,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      backgroundColor: COLORS.accent,
      borderRadius: RADIUS.full,
    },
    progressText: {
      fontSize: moderateScale(12),
      color: COLORS.textSecondary,
      textAlign: "right",
    },
    remainingBox: {
      backgroundColor: COLORS.surfaceSecondary,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      gap: SPACING.xs,
    },
    remainingAmount: {
      fontSize: moderateScale(21),
      fontWeight: "800",
      color: COLORS.primary,
    },
    statsRow: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    statBox: {
      flex: 1,
      minWidth: 0,
      backgroundColor: COLORS.surfaceSecondary,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      gap: SPACING.xs,
    },
    statNumber: {
      fontSize: moderateScale(22),
      fontWeight: "800",
      color: COLORS.primary,
    },
    statLabel: {
      fontSize: moderateScale(11),
      color: COLORS.textSecondary,
      flexShrink: 1,
    },
    nextLabel: {
      fontSize: moderateScale(13),
      fontWeight: "700",
      color: COLORS.textSecondary,
      marginTop: -SPACING.sm,
    },
    installmentRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: SPACING.sm,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.border,
      gap: SPACING.sm,
    },
    installmentInfo: {
      flex: 1,
      minWidth: 0,
      gap: SPACING.xs,
    },
    installmentTitle: {
      fontSize: moderateScale(14),
      fontWeight: "700",
      color: COLORS.primary,
    },
    installmentDate: {
      fontSize: moderateScale(11),
      color: COLORS.textSecondary,
    },
    installmentRight: {
      alignItems: "flex-end",
      gap: SPACING.md,
    },
    installmentAmount: {
      fontSize: moderateScale(14),
      fontWeight: "700",
      color: COLORS.primary,
    },
    status: {
      fontSize: moderateScale(10),
      fontWeight: "700",
      color: "#92400E",
      backgroundColor: "#FEF3C7",
      paddingHorizontal: SPACING.sm,
      paddingVertical: 3,
      borderRadius: RADIUS.sm,
      overflow: "hidden",
      alignSelf: "flex-start",
    },
    paidStatus: {
      color: COLORS.success,
      backgroundColor: "#DCFCE7",
    },
    overdueStatus: {
      color: COLORS.danger,
      backgroundColor: "#FEE2E2",
    },
    scheduleButton: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: SPACING.sm,
      paddingVertical: SPACING.sm,
    },
    scheduleButtonText: {
      fontSize: moderateScale(13),
      fontWeight: "700",
      color: COLORS.primaryLight,
    },
    emptyText: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
    },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: horizontalPadding,
      gap: SPACING.md,
    },
    errorText: {
      fontSize: moderateScale(14),
      color: COLORS.danger,
      textAlign: "center",
    },
    payButton: {
      backgroundColor: COLORS.primary,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderRadius: RADIUS.md,
      marginTop: SPACING.xs,
    },
    payButtonText: {
      color: COLORS.surface,
      fontSize: moderateScale(11),
      fontWeight: "700",
    },
  });
