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
import { useResponsive } from "../../../utils/responsive";
import { useLoanDetails } from "../hooks/useLoanDetails";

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
  partially_paid: "Частично платена",
  paid: "Платена",
  overdue: "Просрочена",
};

export default function LoanDetailsScreen({ loanId }) {
  const router = useRouter();
  const { loan, isLoading, error } = useLoanDetails(loanId);
  const [showAllInstallments, setShowAllInstallments] = useState(false);

  const {
    horizontalPadding,
    contentMaxWidth,
    cardPadding,
    moderateScale,
    sectionGap,
  } = useResponsive();

  const styles = createStyles({
    horizontalPadding,
    contentMaxWidth,
    cardPadding,
    moderateScale,
    sectionGap,
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#233D8B" />
          <Text>Зареждане на кредита...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !loan) {
    return (
      <SafeAreaView style={styles.container}>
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

  const totalPaid = installments.reduce(
    (sum, item) => sum + Number(item.paid_amount || 0),
    0,
  );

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
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Детайли за кредита</Text>
          <Text style={styles.subtitle}>
            {loan.name || "Потребителски кредит"}
          </Text>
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

                    {item.status === "partially_paid" && (
                      <Text style={styles.installmentDate}>
                        Платено: {formatMoney(item.paid_amount)}
                      </Text>
                    )}
                  </View>

                  <View style={styles.installmentRight}>
                    <Text style={styles.installmentAmount}>
                      {formatMoney(item.total_amount)}
                    </Text>

                    <Text
                      style={[
                        styles.status,
                        item.status === "paid" && styles.paidStatus,
                        item.status === "overdue" && styles.overdueStatus,
                        item.status === "partially_paid" &&
                          styles.partialStatus,
                      ]}
                    >
                      {statusLabels[item.status] || item.status}
                    </Text>

                    {item.status !== "paid" &&
                      Number(item.total_amount) >
                        Number(item.paid_amount || 0) && (
                        <Pressable
                          style={styles.payButton}
                          onPress={() =>
                            router.push({
                              pathname: "/payments/[installmentId]",
                              params: {
                                installmentId: item.id,
                                amount: String(
                                  Number(item.total_amount) -
                                    Number(item.paid_amount || 0),
                                ),
                              },
                            })
                          }
                        >
                          <Text style={styles.payButtonText}>
                            Плати вноската
                          </Text>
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
  contentMaxWidth,
  cardPadding,
  moderateScale,
  sectionGap,
}) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#BAC8E0",
    },
    scrollContent: {
      flexGrow: 1,
      width: "100%",
      maxWidth: contentMaxWidth,
      alignSelf: "center",
      paddingHorizontal: horizontalPadding,
      paddingTop: moderateScale(20),
      paddingBottom: 30,
      gap: sectionGap,
    },
    header: {
      gap: 6,
    },
    title: {
      fontSize: moderateScale(27),
      fontWeight: "800",
      color: "#233D8B",
    },
    subtitle: {
      fontSize: moderateScale(16),
      color: "#64748B",
    },
    loanCard: {
      backgroundColor: "#233D8B",
      borderRadius: 20,
      padding: cardPadding,
      gap: 12,
    },
    card: {
      backgroundColor: "#FFFFFF",
      borderRadius: 20,
      padding: cardPadding,
      gap: 16,
    },
    cardLabel: {
      fontSize: moderateScale(13),
      color: "#64748B",
    },
    amount: {
      fontSize: moderateScale(29),
      fontWeight: "800",
      color: "#FFFFFF",
    },
    loanDetails: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 24,
      marginTop: 8,
    },
    detailItem: {
      flex: 1,
      minWidth: 110,
      gap: 5,
    },
    detailValue: {
      fontSize: moderateScale(16),
      fontWeight: "700",
      color: "#FFFFFF",
    },
    sectionTitle: {
      fontSize: moderateScale(18),
      fontWeight: "800",
      color: "#233D8B",
    },
    amountRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 8,
    },
    paidAmount: {
      fontSize: moderateScale(15),
      fontWeight: "700",
      color: "#176B45",
    },
    progressBackground: {
      height: 10,
      backgroundColor: "#E8EDF5",
      borderRadius: 10,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      backgroundColor: "#3159A5",
      borderRadius: 10,
    },
    progressText: {
      fontSize: moderateScale(12),
      color: "#64748B",
      textAlign: "right",
    },
    remainingBox: {
      backgroundColor: "#F5F7FB",
      borderRadius: 12,
      padding: 14,
      gap: 5,
    },
    remainingAmount: {
      fontSize: moderateScale(21),
      fontWeight: "800",
      color: "#233D8B",
    },
    statsRow: {
      flexDirection: "row",
      gap: 12,
    },
    statBox: {
      flex: 1,
      minWidth: 0,
      backgroundColor: "#F5F7FB",
      borderRadius: 12,
      padding: 12,
      gap: 5,
    },
    statNumber: {
      fontSize: moderateScale(22),
      fontWeight: "800",
      color: "#233D8B",
    },
    statLabel: {
      fontSize: moderateScale(11),
      color: "#64748B",
      flexShrink: 1,
    },
    nextLabel: {
      fontSize: moderateScale(13),
      fontWeight: "700",
      color: "#64748B",
    },
    installmentRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: "#E9EDF4",
      gap: 10,
    },
    installmentInfo: {
      flex: 1,
      minWidth: 0,
      gap: 5,
    },
    installmentTitle: {
      fontSize: moderateScale(14),
      fontWeight: "700",
      color: "#233D8B",
    },
    installmentDate: {
      fontSize: moderateScale(11),
      color: "#64748B",
    },
    installmentRight: {
      alignItems: "flex-end",
      gap: 5,
    },
    installmentAmount: {
      fontSize: moderateScale(14),
      fontWeight: "700",
      color: "#233D8B",
    },
    status: {
      fontSize: moderateScale(10),
      fontWeight: "700",
      color: "#92400E",
      backgroundColor: "#FEF3C7",
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 8,
      overflow: "hidden",
    },
    paidStatus: {
      color: "#176B45",
      backgroundColor: "#DCFCE7",
    },
    overdueStatus: {
      color: "#B91C1C",
      backgroundColor: "#FEE2E2",
    },
    partialStatus: {
      color: "#1D4ED8",
      backgroundColor: "#DBEAFE",
    },
    scheduleButton: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
      paddingVertical: 12,
    },
    scheduleButtonText: {
      fontSize: moderateScale(13),
      fontWeight: "700",
      color: "#233D8B",
    },
    emptyText: {
      fontSize: moderateScale(13),
      color: "#64748B",
    },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: horizontalPadding,
      gap: 12,
    },
    errorText: {
      fontSize: moderateScale(14),
      color: "#DC2626",
      textAlign: "center",
    },
    payButton: {
      backgroundColor: "#233D8B",
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 9,
      marginTop: 5,
    },
    payButtonText: {
      color: "#FFFFFF",
      fontSize: moderateScale(11),
      fontWeight: "700",
    },
  });
