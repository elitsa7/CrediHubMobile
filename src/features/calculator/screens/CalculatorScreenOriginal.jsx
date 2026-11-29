import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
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
  const { isSmallPhone, horizontalPadding, cardPadding, moderateScale } =
    useResponsive();

  const styles = createStyles({
    isSmallPhone,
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
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainContent}>
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#233D8B" />
            </Pressable>
            <Text style={styles.title}>Кредитен калкулатор</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>ТВОЯТА МЕСЕЧНА ВНОСКА</Text>

            <Text style={styles.monthlyPayment}>
              {result.monthlyPayment.toFixed(2)} €
            </Text>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryStats}>
              <View style={styles.summaryStat}>
                <Text style={styles.summaryStatLabel}>Обща лихва</Text>
                <Text style={styles.summaryStatValue}>
                  {result.totalInterest.toFixed(2)} €
                </Text>
              </View>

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
                <Text style={styles.label}>Сума на кредита</Text>
                <Text style={styles.value}>
                  {amount.toLocaleString("bg-BG")} €
                </Text>
              </View>

              <Slider
                style={styles.slider}
                minimumValue={LOAN_CONFIG.minAmount}
                maximumValue={LOAN_CONFIG.maxAmount}
                step={LOAN_CONFIG.amountStep}
                value={amount}
                onValueChange={setAmount}
                minimumTrackTintColor={COLORS.primaryLight}
                maximumTrackTintColor={COLORS.border}
                thumbTintColor={COLORS.primaryLight}
              />

              <View style={styles.rangeLabels}>
                <Text style={styles.rangeText}>300 €</Text>
                <Text style={styles.rangeText}>30 000 €</Text>
              </View>
            </View>

            <View style={styles.controlDivider} />

            <View style={styles.sliderSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.label}>Срок на кредита</Text>
                <Text style={styles.value}>{months} месеца</Text>
              </View>

              <Slider
                style={styles.slider}
                minimumValue={LOAN_CONFIG.minMonths}
                maximumValue={LOAN_CONFIG.maxMonths}
                step={1}
                value={months}
                onValueChange={setMonths}
                minimumTrackTintColor={COLORS.primaryLight}
                maximumTrackTintColor={COLORS.border}
                thumbTintColor={COLORS.primaryLight}
              />

              <View style={styles.rangeLabels}>
                <Text style={styles.rangeText}>3 месеца</Text>
                <Text style={styles.rangeText}>60 месеца</Text>
              </View>
            </View>

            <View style={styles.interestInfo}>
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
      </ScrollView>
      <View style={styles.footer}>
        <Ionicons name="shield-checkmark-outline" size={16} color="#233D8B" />
        <Text style={styles.footerText}>Сигурност и прозрачност</Text>
      </View>
    </SafeAreaView>
  );
}

const createStyles = ({
  isSmallPhone,
  horizontalPadding,
  cardPadding,
  moderateScale,
}) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },
    scroll: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      paddingHorizontal: horizontalPadding,
      paddingTop: moderateScale(SPACING.lg),
      paddingBottom: SPACING.md,
    },
    mainContent: {
      flexGrow: 1,
      justifyContent: "space-between",
      gap: moderateScale(SPACING.md),
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      marginBottom: SPACING.lg,
    },
    backButton: {
      width: moderateScale(40),
      height: moderateScale(40),
      borderRadius: RADIUS.md,
      justifyContent: "center",
      alignItems: "center",
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 19 : 22),
      fontWeight: "800",
      color: COLORS.primary,
      flex: 1,
      letterSpacing: -0.5,
    },
    summaryCard: {
      backgroundColor: COLORS.primary,
      paddingHorizontal: cardPadding,
      paddingVertical: moderateScale(isSmallPhone ? 16 : 19),
      borderRadius: RADIUS.xl,
      marginBottom: SPACING.md,
      ...SHADOWS.card,
    },
    summaryLabel: {
      color: "#DCE5F5",
      fontSize: moderateScale(11),
      fontWeight: "700",
      letterSpacing: 0.5,
    },
    monthlyPayment: {
      color: COLORS.surface,
      fontSize: moderateScale(isSmallPhone ? 31 : 36),
      fontWeight: "800",
      marginTop: SPACING.sm,
      marginBottom: SPACING.md,
    },
    summaryDivider: {
      height: 1,
      backgroundColor: "#6478AD",
      marginBottom: SPACING.md,
    },
    summaryStats: {
      flexDirection: "row",
      gap: SPACING.md,
    },
    summaryStat: {
      flex: 1,
      gap: SPACING.xs,
      minWidth: 0,
    },
    summaryStatLabel: {
      color: "#DCE5F5",
      fontSize: moderateScale(12),
    },
    summaryStatValue: {
      color: COLORS.surface,
      fontSize: moderateScale(isSmallPhone ? 14 : 16),
      fontWeight: "700",
      flexShrink: 1,
    },
    controlsCard: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      gap: moderateScale(SPACING.lg),
      marginBottom: SPACING.sm,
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
      fontSize: moderateScale(14),
      fontWeight: "700",
    },
    value: {
      color: COLORS.primaryLight,
      fontSize: moderateScale(17),
      fontWeight: "800",
    },
    slider: {
      width: "100%",
      height: 32,
    },
    rangeLabels: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    rangeText: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(11),
    },
    controlDivider: {
      height: 1,
      backgroundColor: COLORS.border,
    },
    interestInfo: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: SPACING.xs,
      gap: SPACING.sm,
    },
    interestLabel: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(13),
      flexShrink: 1,
    },
    interestValue: {
      color: COLORS.primaryLight,
      fontSize: moderateScale(15),
      fontWeight: "800",
    },
    applyButton: {
      backgroundColor: COLORS.primary,
      borderRadius: RADIUS.md,
      padding: moderateScale(17),
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: SPACING.sm,
      marginTop: SPACING.xs,
      marginBottom: 0,
      minHeight: moderateScale(54),
      ...SHADOWS.button,
    },
    applyButtonText: {
      color: COLORS.surface,
      fontSize: moderateScale(15),
      fontWeight: "700",
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: SPACING.sm,
      paddingVertical: SPACING.md,
      borderTopWidth: 1,
      borderTopColor: COLORS.border,
    },
    footerText: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(12),
      fontWeight: "600",
    },
  });
