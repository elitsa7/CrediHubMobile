import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Slider from "@react-native-community/slider";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";
import { calculateLoan } from "../utils/calculateLoan";
import { LOAN_CONFIG } from "../../../config/loanConfig";

export default function CalculatorScreen() {
  const {
    isSmallPhone,
    isCompactHeight,
    horizontalPadding,
    cardPadding,
    moderateScale,
  } = useResponsive();

  const styles = createStyles({
    isSmallPhone,
    isCompactHeight,
    horizontalPadding,
    cardPadding,
    moderateScale,
  });
  const router = useRouter();
  const [amount, setAmount] = useState(300);
  const [months, setMonths] = useState(3);
  const result = calculateLoan(amount, LOAN_CONFIG.annualInterestRate, months);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mainContent}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Кредитен калкулатор</Text>
            <Text style={styles.subtitle}>
              Планирай кредита според възможностите си.
            </Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>ТВОЯТА МЕСЕЧНА ВНОСКА</Text>
              <Text style={styles.monthlyPayment}>
                {result.monthlyPayment.toFixed(2)} €
              </Text>
              <Text style={styles.summaryCaption}>на месец</Text>
            </View>

            <View style={styles.summaryIcon}>
              <Ionicons name="wallet-outline" size={26} color="#FFFFFF" />
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryStats}>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryStatLabel}>Обща лихва</Text>
              <Text style={styles.summaryStatValue}>
                {result.totalInterest.toFixed(2)} €
              </Text>
            </View>

            <View style={styles.statsSeparator} />

            <View style={styles.summaryStat}>
              <Text style={styles.summaryStatLabel}>Общо плащане</Text>
              <Text style={styles.summaryStatValue}>
                {result.totalPayment.toFixed(2)} €
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.controlsCard}>
          <View style={styles.sliderSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.label}>Размер на кредита</Text>
              <Text style={styles.value}>
                {amount.toLocaleString("bg-BG")} €
              </Text>
            </View>

            <View style={styles.amountControls}>
              <Pressable
                style={styles.adjustButton}
                onPress={() =>
                  setAmount(
                    Math.max(
                      LOAN_CONFIG.minAmount,
                      amount - LOAN_CONFIG.amountStep,
                    ),
                  )
                }
              >
                <Ionicons name="remove" size={20} color={COLORS.primary} />
              </Pressable>

              <Slider
                style={styles.amountSlider}
                minimumValue={LOAN_CONFIG.minAmount}
                maximumValue={LOAN_CONFIG.maxAmount}
                step={LOAN_CONFIG.amountStep}
                value={amount}
                onValueChange={setAmount}
                minimumTrackTintColor={COLORS.accent}
                maximumTrackTintColor={COLORS.border}
                thumbTintColor={COLORS.primaryLight}
              />

              <Pressable
                style={styles.adjustButton}
                onPress={() =>
                  setAmount(
                    Math.min(
                      LOAN_CONFIG.maxAmount,
                      amount + LOAN_CONFIG.amountStep,
                    ),
                  )
                }
              >
                <Ionicons name="add" size={20} color={COLORS.primary} />
              </Pressable>
            </View>

            <View style={styles.rangeLabels}>
              <Text style={styles.rangeText}>
                {LOAN_CONFIG.minAmount.toLocaleString("bg-BG")} €
              </Text>
              <Text style={styles.rangeText}>
                {LOAN_CONFIG.maxAmount.toLocaleString("bg-BG")} €
              </Text>
            </View>
          </View>

          <View style={styles.controlDivider} />

          <View style={styles.sliderSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.label}>Срок на кредита</Text>
              <Text style={styles.value}>{months} месеца</Text>
            </View>

            <View style={styles.monthOptions}>
              {[3, 6, 12, 24, 36, 48, 60]
                .filter(
                  (value) =>
                    value >= LOAN_CONFIG.minMonths &&
                    value <= LOAN_CONFIG.maxMonths,
                )
                .map((value) => (
                  <Pressable
                    key={value}
                    onPress={() => setMonths(value)}
                    style={[
                      styles.monthOption,
                      months === value && styles.monthOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.monthOptionText,
                        months === value && styles.monthOptionTextActive,
                      ]}
                    >
                      {value}
                    </Text>
                  </Pressable>
                ))}
            </View>

            <Slider
              style={styles.termSlider}
              minimumValue={LOAN_CONFIG.minMonths}
              maximumValue={LOAN_CONFIG.maxMonths}
              step={1}
              value={months}
              onValueChange={setMonths}
              minimumTrackTintColor={COLORS.accent}
              maximumTrackTintColor={COLORS.border}
              thumbTintColor={COLORS.primaryLight}
            />

            <View style={styles.rangeLabels}>
              <Text style={styles.rangeText}>
                {LOAN_CONFIG.minMonths} месеца
              </Text>
              <Text style={styles.rangeText}>
                {LOAN_CONFIG.maxMonths} месеца
              </Text>
            </View>
          </View>

          <View style={styles.interestInfo}>
            <View style={styles.interestIcon}>
              <Ionicons
                name="trending-up-outline"
                size={18}
                color={COLORS.primaryLight}
              />
            </View>
            <Text style={styles.interestLabel}>Фиксирана годишна лихва</Text>
            <Text style={styles.interestValue}>
              {LOAN_CONFIG.annualInterestRate}%
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.applyButton}
          onPress={() =>
            router.push({
              pathname: "/apply",
              params: {
                amount: String(amount),
                months: String(months),
                annualRate: String(LOAN_CONFIG.annualInterestRate),
                monthlyPayment: result.monthlyPayment.toFixed(2),
              },
            })
          }
        >
          <Text style={styles.applyButtonText}>Кандидатствай за кредит</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const createStyles = ({
  isSmallPhone,
  isCompactHeight,
  horizontalPadding,
  cardPadding,
  moderateScale,
}) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },
    mainContent: {
      flex: 1,
      justifyContent: "flex-start",
      gap: isCompactHeight ? 0 : moderateScale(SPACING.md),
      paddingHorizontal: horizontalPadding,
    },
    header: {
      width: "100%",
      marginTop: SPACING.sm,
      marginBottom: SPACING.md,
    },
    headerText: {
      alignItems: "center",
      width: "100%",
      gap: SPACING.xs,
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 23 : 26),
      fontWeight: "800",
      color: COLORS.primary,
      letterSpacing: -0.6,
    },
    subtitle: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
      lineHeight: moderateScale(19),
    },
    summaryCard: {
      backgroundColor: COLORS.primary,
      padding: cardPadding,
      borderRadius: RADIUS.xl,
      marginBottom: SPACING.sm,
      gap: SPACING.md,
      ...SHADOWS.card,
    },
    summaryTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    summaryLabel: {
      color: "#C5D5F5",
      fontSize: moderateScale(11),
      fontWeight: "700",
      letterSpacing: 0.7,
    },
    monthlyPayment: {
      color: COLORS.surface,
      fontSize: moderateScale(isSmallPhone ? 32 : 38),
      fontWeight: "800",
      marginTop: SPACING.sm,
      letterSpacing: -1,
    },
    summaryCaption: {
      color: "#C5D5F5",
      fontSize: moderateScale(12),
    },
    summaryIcon: {
      width: moderateScale(52),
      height: moderateScale(52),
      borderRadius: RADIUS.lg,
      backgroundColor: "#233D8B",
      justifyContent: "center",
      alignItems: "center",
    },
    summaryDivider: {
      height: 1,
      backgroundColor: "#405580",
    },
    summaryStats: {
      flexDirection: "row",
      alignItems: "center",
    },
    summaryStat: {
      flex: 1,
      gap: SPACING.xs,
    },
    summaryStatLabel: {
      color: "#C5D5F5",
      fontSize: moderateScale(12),
    },
    summaryStatValue: {
      color: COLORS.surface,
      fontSize: moderateScale(16),
      fontWeight: "800",
    },
    statsSeparator: {
      width: 1,
      height: moderateScale(35),
      backgroundColor: "#405580",
      marginHorizontal: SPACING.md,
    },
    amountControls: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    adjustButton: {
      width: moderateScale(40),
      height: moderateScale(40),
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      justifyContent: "center",
      alignItems: "center",
    },
    monthOptions: {
      flexDirection: "row",
      justifyContent: "space-between",
      flexWrap: "nowrap",
      gap: moderateScale(6),
    },
    monthOption: {
      flex: 1,
      minWidth: 0,
      paddingVertical: moderateScale(10),
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      alignItems: "center",
      justifyContent: "center",
    },
    monthOptionActive: {
      backgroundColor: COLORS.primary,
    },
    monthOptionText: {
      color: COLORS.primary,
      fontSize: moderateScale(13),
      fontWeight: "700",
    },
    monthOptionTextActive: {
      color: COLORS.surface,
    },
    interestIcon: {
      width: moderateScale(34),
      height: moderateScale(34),
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      justifyContent: "center",
      alignItems: "center",
    },
    controlsCard: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      gap: moderateScale(SPACING.sm),
      ...SHADOWS.card,
    },
    sliderSection: {
      gap: SPACING.sm,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: SPACING.sm,
    },
    label: {
      color: COLORS.primary,
      fontSize: moderateScale(15),
      fontWeight: "700",
    },
    value: {
      color: COLORS.primaryLight,
      fontSize: moderateScale(18),
      fontWeight: "800",
    },
    amountSlider: {
      flex: 1,
      height: moderateScale(40),
    },
    termSlider: {
      width: "100%",
      height: moderateScale(40),
      marginTop: SPACING.sm,
    },
    rangeLabels: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    rangeText: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(12),
    },
    controlDivider: {
      height: 1,
      backgroundColor: COLORS.border,
    },
    interestInfo: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      paddingTop: SPACING.xs,
    },
    interestLabel: {
      flex: 1,
      color: COLORS.textSecondary,
      fontSize: moderateScale(13),
    },
    interestValue: {
      color: COLORS.primaryLight,
      fontSize: moderateScale(16),
      fontWeight: "800",
    },
    breakdownCard: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      gap: SPACING.md,
      ...SHADOWS.card,
    },
    breakdownTitle: {
      color: COLORS.primary,
      fontSize: moderateScale(18),
      fontWeight: "800",
    },
    breakdownValues: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: SPACING.md,
    },
    breakdownItem: {
      flex: 1,
      gap: SPACING.xs,
    },
    breakdownLabelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.xs,
    },
    principalDot: {
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: COLORS.accent,
    },
    interestDot: {
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: "#A5B4D4",
    },
    breakdownLabel: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(12),
    },
    breakdownValue: {
      color: COLORS.primary,
      fontSize: moderateScale(17),
      fontWeight: "800",
    },
    breakdownBar: {
      height: moderateScale(10),
      flexDirection: "row",
      overflow: "hidden",
      borderRadius: RADIUS.full,
      backgroundColor: COLORS.surfaceSecondary,
    },
    principalBar: {
      height: "100%",
      backgroundColor: COLORS.accent,
    },
    interestBar: {
      height: "100%",
      backgroundColor: "#A5B4D4",
    },
    totalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      borderTopWidth: 1,
      borderTopColor: COLORS.border,
      paddingTop: SPACING.md,
    },
    totalLabel: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(14),
      fontWeight: "600",
    },
    totalValue: {
      color: COLORS.primary,
      fontSize: moderateScale(19),
      fontWeight: "800",
    },
    applyButton: {
      backgroundColor: COLORS.primary,
      borderRadius: RADIUS.lg,
      minHeight: moderateScale(58),
      padding: SPACING.lg,
      justifyContent: "center",
      alignItems: "center",
      marginTop: SPACING.xs,
      ...SHADOWS.button,
    },
    applyButtonText: {
      color: COLORS.surface,
      fontSize: moderateScale(16),
      fontWeight: "800",
    },
  });
