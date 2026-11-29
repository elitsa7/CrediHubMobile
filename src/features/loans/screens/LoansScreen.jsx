import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useLoans } from "../hooks/useLoans";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function LoansScreen() {
  const {
    activeLoans,
    completedLoans,
    isLoading,
    error,
    refreshing,
    refreshLoans,
  } = useLoans();
  const router = useRouter();

  const { horizontalPadding, cardPadding, moderateScale, sectionGap } =
    useResponsive();

  const styles = createStyles({
    horizontalPadding,
    cardPadding,
    moderateScale,
    sectionGap,
  });

  const renderLoan = ({ item }) => (
    <Pressable
      style={styles.loanCard}
      onPress={() =>
        router.push({
          pathname: "/loans/[id]",
          params: { id: item.id },
        })
      }
    >
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <Ionicons name="wallet-outline" size={22} color={COLORS.primary} />
        </View>

        <View style={styles.loanTitleContainer}>
          <Text style={styles.loanName}>
            {item.name || "Потребителски кредит"}
          </Text>
          <Text
            style={[
              styles.loanStatus,
              completedLoans.some((loan) => loan.id === item.id) &&
                styles.completedLoanStatus,
            ]}
          >
            {completedLoans.some((loan) => loan.id === item.id)
              ? "Приключен кредит"
              : "Активен кредит"}
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
      </View>

      <View style={styles.amountContainer}>
        <Text style={styles.label}>Размер на кредита</Text>

        <Text style={styles.amount}>
          {Number(item.principal_amount).toLocaleString("bg-BG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          €
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.details}>
        <View style={styles.detailColumn}>
          <Text style={styles.label}>Годишна лихва</Text>
          <Text style={styles.detailValue}>{item.annual_interest_rate}%</Text>
        </View>

        <View style={styles.detailColumn}>
          <Text style={styles.label}>Срок</Text>
          <Text style={styles.detailValue}>{item.term_months} месеца</Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="wallet-outline" size={20} color={COLORS.accent} />
            </View>

            <Text style={styles.statValue}>{activeLoans.length}</Text>
            <Text style={styles.statLabel}>Активни кредити</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.completedStatIcon]}>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color={COLORS.success}
              />
            </View>

            <Text style={styles.statValue}>{completedLoans.length}</Text>
            <Text style={styles.statLabel}>Приключени</Text>
          </View>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#233D8B" />
          <Text style={styles.message}>Зареждане на кредитите...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={42} color="#DC2626" />
          <Text style={styles.error}>Не успяхме да заредим кредитите.</Text>
          <Text style={styles.message}>{error}</Text>
        </View>
      ) : activeLoans.length === 0 && completedLoans.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="wallet-outline" size={55} color="#64748B" />
          <Text style={styles.emptyTitle}>Все още нямаш кредити</Text>
          <Text style={styles.message}>
            Тук ще се показват одобрените ти кредити.
          </Text>
        </View>
      ) : (
        <FlatList
          style={styles.listView}
          data={activeLoans}
          renderItem={renderLoan}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.sectionTitle}>Твоите активни кредити</Text>
          }
          ListEmptyComponent={
            <Text style={styles.message}>Нямаш активни кредити.</Text>
          }
          ListFooterComponent={
            completedLoans.length > 0 ? (
              <View style={styles.completedSection}>
                <Text style={styles.sectionTitle}>Кредитна история</Text>

                {completedLoans.map((loan) => (
                  <View key={loan.id}>{renderLoan({ item: loan })}</View>
                ))}
              </View>
            ) : null
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshLoans}
              colors={["#233D8B"]}
              tintColor="#233D8B"
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const createStyles = ({ horizontalPadding, cardPadding, moderateScale }) =>
  StyleSheet.create({
    container: {
      flex: 1,
      width: "100%",
      backgroundColor: COLORS.background,
      paddingHorizontal: horizontalPadding,
    },
    header: {
      paddingTop: moderateScale(SPACING.xl),
      paddingBottom: moderateScale(SPACING.lg),
    },
    title: {
      fontSize: moderateScale(27),
      fontWeight: "800",
      color: COLORS.primary,
      letterSpacing: -0.5,
    },
    subtitle: {
      fontSize: moderateScale(14),
      color: COLORS.textSecondary,
      marginTop: SPACING.sm,
    },
    statsContainer: {
      flexDirection: "row",
      gap: SPACING.md,
      marginBottom: SPACING.xl,
    },
    statCard: {
      flex: 1,
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.lg,
      padding: cardPadding,
      ...SHADOWS.card,
    },
    statIcon: {
      width: 40,
      height: 40,
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: SPACING.md,
    },
    completedStatIcon: {
      backgroundColor: "#DCFCE7",
    },
    statValue: {
      fontSize: moderateScale(25),
      fontWeight: "800",
      color: COLORS.primary,
    },
    statLabel: {
      fontSize: moderateScale(12),
      color: COLORS.textSecondary,
      marginTop: SPACING.xs,
    },
    listView: {
      flex: 1,
      minHeight: 0,
      width: "100%",
    },
    list: {
      flexGrow: 1,
      paddingTop: SPACING.xs,
      paddingBottom: SPACING.xxxl,
    },
    sectionTitle: {
      fontSize: moderateScale(19),
      fontWeight: "800",
      color: COLORS.primary,
      letterSpacing: -0.4,
      marginBottom: SPACING.lg,
    },
    loanCard: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      marginBottom: SPACING.lg,
      ...SHADOWS.card,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
    },
    iconContainer: {
      width: 46,
      height: 46,
      flexShrink: 0,
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      justifyContent: "center",
      alignItems: "center",
    },
    loanTitleContainer: {
      flex: 1,
      minWidth: 0,
    },
    loanName: {
      fontSize: moderateScale(16),
      fontWeight: "700",
      color: COLORS.primary,
    },
    loanStatus: {
      fontSize: moderateScale(12),
      color: COLORS.success,
      fontWeight: "600",
      marginTop: 3,
    },
    completedLoanStatus: {
      color: COLORS.danger,
    },
    amountContainer: {
      marginTop: SPACING.md,
      marginBottom: SPACING.sm,
    },
    label: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
    },
    amount: {
      fontSize: moderateScale(27),
      fontWeight: "800",
      color: COLORS.primary,
      marginTop: SPACING.xs,
      flexShrink: 1,
    },
    divider: {
      height: 1,
      backgroundColor: COLORS.border,
      marginVertical: SPACING.md,
    },
    details: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: SPACING.md,
    },
    detailColumn: {
      flex: 1,
      minWidth: 0,
    },
    detailValue: {
      fontSize: moderateScale(16),
      fontWeight: "700",
      color: COLORS.primary,
      marginTop: SPACING.xs,
    },
    completedSection: {
      marginTop: SPACING.sm,
    },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: horizontalPadding,
    },
    emptyTitle: {
      fontSize: moderateScale(18),
      fontWeight: "700",
      color: COLORS.primary,
      marginTop: SPACING.lg,
      textAlign: "center",
    },
    message: {
      fontSize: moderateScale(14),
      color: COLORS.textSecondary,
      textAlign: "center",
      marginTop: SPACING.sm,
    },
    error: {
      fontSize: moderateScale(16),
      fontWeight: "700",
      color: COLORS.danger,
      marginTop: SPACING.md,
      textAlign: "center",
    },
  });
