import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function ApplicationReview({
  profile,
  monthlyIncome,
  workplace,
  employmentType,
  loanPurpose,
  loan,
  onBack,
  onSubmit,
  isSubmitting,
}) {
  const { isSmallPhone, cardPadding, moderateScale, sectionGap } =
    useResponsive();

  const styles = createStyles({
    isSmallPhone,
    cardPadding,
    moderateScale,
    sectionGap,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Преглед на заявката</Text>

      <Text style={styles.subtitle}>
        Провери въведената информация преди изпращане.
      </Text>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="person-outline" size={22} color="#233D8B" />
          <Text style={styles.sectionTitle}>Лични данни</Text>
        </View>

        <ReviewRow styles={styles} label="Три имена" value={profile.fullName} />
        <ReviewRow styles={styles} label="Телефон" value={profile.phone} />
        <ReviewRow styles={styles} label="Имейл" value={profile.email} />
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="briefcase-outline" size={22} color="#233D8B" />
          <Text style={styles.sectionTitle}>Финансова информация</Text>
        </View>

        <ReviewRow
          styles={styles}
          label="Месечен доход"
          value={monthlyIncome ? `${monthlyIncome} €` : ""}
        />
        <ReviewRow styles={styles} label="Месторабота" value={workplace} />
        <ReviewRow styles={styles} label="Вид заетост" value={employmentType} />
        <ReviewRow styles={styles} label="Цел на кредита" value={loanPurpose} />
      </View>

      <View style={styles.loanCard}>
        <View style={styles.cardHeader}>
          <Ionicons name="wallet-outline" size={22} color="#FFFFFF" />
          <Text style={styles.loanTitle}>Параметри на кредита</Text>
        </View>

        <Text style={styles.loanLabel}>Месечна вноска</Text>

        <Text style={styles.loanPayment}>
          {loan.monthlyPayment.toFixed(2)} €
        </Text>

        <View style={styles.divider} />

        <LoanRow
          styles={styles}
          label="Желана сума"
          value={`${loan.amount.toFixed(2)} €`}
        />

        <LoanRow styles={styles} label="Срок" value={`${loan.months} месеца`} />

        <LoanRow
          styles={styles}
          label="Годишна лихва"
          value={`${loan.annualRate.toFixed(2)} %`}
        />
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[styles.submitButton, isSubmitting && { opacity: 0.6 }]}
          onPress={onSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? "Изпращане..." : "Изпрати заявката"}
          </Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>

        <Pressable style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={18} color="#233D8B" />
          <Text style={styles.backButtonText}>Назад към данните</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ReviewRow({ styles, label, value }) {
  return (
    <View style={styles.reviewRow}>
      <Text style={styles.reviewLabel}>{label}</Text>
      <Text style={styles.reviewValue}>{value || "—"}</Text>
    </View>
  );
}

function LoanRow({ styles, label, value }) {
  return (
    <View style={styles.loanRow}>
      <Text style={styles.loanText}>{label}</Text>
      <Text style={styles.loanValue}>{value}</Text>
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
      gap: sectionGap,
      paddingBottom: SPACING.xl,
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 20 : 23),
      fontWeight: "800",
      color: COLORS.primary,
    },
    subtitle: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
      marginTop: -8,
      marginBottom: 4,
    },
    card: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      gap: SPACING.md,
      ...SHADOWS.card,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      marginBottom: 4,
    },
    sectionTitle: {
      fontSize: moderateScale(17),
      fontWeight: "700",
      color: COLORS.primary,
    },
    reviewRow: {
      gap: SPACING.xs,
      paddingBottom: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.border,
    },
    reviewLabel: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
    },
    reviewValue: {
      fontSize: moderateScale(15),
      fontWeight: "600",
      color: COLORS.text,
      flexShrink: 1,
    },
    loanCard: {
      backgroundColor: COLORS.primary,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      gap: SPACING.md,
      ...SHADOWS.card,
    },
    loanTitle: {
      fontSize: moderateScale(17),
      fontWeight: "700",
      color: COLORS.surface,
    },
    loanLabel: {
      fontSize: moderateScale(13),
      color: "#DCE5F5",
    },
    loanPayment: {
      fontSize: moderateScale(isSmallPhone ? 26 : 30),
      fontWeight: "800",
      color: COLORS.surface,
    },
    divider: {
      height: 1,
      backgroundColor: "#6478AD",
      marginVertical: SPACING.sm,
    },
    loanRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: SPACING.sm,
      flexWrap: "wrap",
    },
    loanText: {
      fontSize: moderateScale(13),
      color: "#DCE5F5",
      flexShrink: 1,
    },
    loanValue: {
      fontSize: moderateScale(14),
      fontWeight: "700",
      color: COLORS.surface,
      flexShrink: 1,
    },
    actions: {
      gap: SPACING.md,
      marginTop: SPACING.lg,
    },
    submitButton: {
      backgroundColor: COLORS.primary,
      paddingVertical: moderateScale(16),
      borderRadius: RADIUS.md,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.md,
      ...SHADOWS.button,
    },
    submitButtonText: {
      color: COLORS.surface,
      fontSize: moderateScale(15),
      fontWeight: "700",
    },
    backButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
      paddingVertical: moderateScale(14),
      borderRadius: RADIUS.md,
      borderWidth: 1.5,
      borderColor: COLORS.primary,
      backgroundColor: "transparent",
    },
    backButtonText: {
      color: COLORS.primary,
      fontSize: moderateScale(14),
      fontWeight: "600",
    },
  });
