import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function ApplicationFormStep({
  profile,
  loan,
  monthlyIncome,
  setMonthlyIncome,
  workplace,
  setWorkplace,
  employmentType,
  setEmploymentType,
  loanPurpose,
  setLoanPurpose,
  onNext,
  onBack,
}) {
  const { isSmallPhone, cardPadding, moderateScale, sectionGap } =
    useResponsive();

  const styles = createStyles({
    isSmallPhone,
    cardPadding,
    moderateScale,
    sectionGap,
  });
  const purposes = [
    "Ремонт на жилище",
    "Покупка на автомобил",
    "Обединяване на задължения",
    "Лични нужди",
    "Покупка на техника",
    "Друго",
  ];

  const employmentOptions = [
    "Трудов договор",
    "Самоосигуряващо се лице",
    "Граждански договор",
    "Безработен",
  ];

  const renderHeader = (icon, title) => (
    <View style={styles.cardHeader}>
      <View style={styles.iconContainer}>
        <Ionicons name={icon} size={22} color="#233D8B" />
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  const renderOption = (option, selected, onSelect) => (
    <Pressable
      key={option}
      style={[styles.option, selected && styles.optionActive]}
      onPress={() => onSelect(option)}
    >
      <Ionicons
        name={selected ? "radio-button-on" : "radio-button-off"}
        size={20}
        color={selected ? "#233D8B" : "#94A3B8"}
      />
      <Text style={[styles.optionText, selected && styles.optionTextActive]}>
        {option}
      </Text>
    </Pressable>
  );

  const handleEmploymentSelect = (option) => {
    setEmploymentType(option);

    if (option === "Безработен") {
      setWorkplace("");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {renderHeader("person-outline", "Лични данни")}

        <InfoRow styles={styles} label="Три имена" value={profile.fullName} />
        <InfoRow styles={styles} label="Телефон" value={profile.phone} />
        <InfoRow styles={styles} label="Имейл" value={profile.email} />
      </View>

      <View style={styles.card}>
        {renderHeader("wallet-outline", "Параметри на кредита")}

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

        <View style={styles.paymentRow}>
          <Text style={styles.paymentLabel}>Месечна вноска</Text>
          <Text style={styles.paymentValue}>
            {loan.monthlyPayment.toFixed(2)} €
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        {renderHeader("flag-outline", "Цел на кредита")}

        <View style={styles.optionsContainer}>
          {purposes.map((option) =>
            renderOption(option, loanPurpose === option, setLoanPurpose),
          )}
        </View>
      </View>

      <View style={styles.card}>
        {renderHeader("briefcase-outline", "Финансова информация")}

        <Text style={styles.label}>Месечен доход (нето)</Text>
        <TextInput
          style={styles.input}
          placeholder="Например 1500"
          placeholderTextColor="#94A3B8"
          keyboardType="decimal-pad"
          value={monthlyIncome}
          onChangeText={setMonthlyIncome}
        />

        {employmentType !== "Безработен" && (
          <>
            <Text style={styles.label}>Месторабота</Text>
            <TextInput
              style={styles.input}
              placeholder="Име на работодателя"
              placeholderTextColor="#94A3B8"
              value={workplace}
              onChangeText={setWorkplace}
            />
          </>
        )}

        <Text style={styles.label}>Вид заетост</Text>

        <View style={styles.optionsContainer}>
          {employmentOptions.map((option) =>
            renderOption(
              option,
              employmentType === option,
              handleEmploymentSelect,
            ),
          )}
        </View>
      </View>

      <Pressable style={styles.nextButton} onPress={onNext}>
        <Text style={styles.nextButtonText}>Продължи към преглед</Text>
        <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
      </Pressable>
      <Pressable style={styles.backButton} onPress={onBack}>
        <Ionicons name="arrow-back" size={18} color="#233D8B" />
        <Text style={styles.backButtonText}>Назад към калкулатора</Text>
      </Pressable>
    </View>
  );
}

function InfoRow({ styles, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || "—"}</Text>
    </View>
  );
}

function LoanRow({ styles, label, value }) {
  return (
    <View style={styles.loanRow}>
      <Text style={styles.loanLabel}>{label}</Text>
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
      gap: sectionGap / 2,
      paddingBottom: SPACING.xl,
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
      marginBottom: SPACING.xs,
    },
    iconContainer: {
      width: moderateScale(44),
      height: moderateScale(44),
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      alignItems: "center",
      justifyContent: "center",
    },
    sectionTitle: {
      fontSize: moderateScale(16),
      fontWeight: "700",
      color: COLORS.primary,
      flexShrink: 1,
    },
    infoRow: {
      gap: SPACING.xs,
      paddingBottom: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.border,
    },
    infoLabel: {
      fontSize: moderateScale(12),
      color: COLORS.textSecondary,
    },
    infoValue: {
      fontSize: moderateScale(15),
      fontWeight: "600",
      color: COLORS.text,
      flexShrink: 1,
    },
    loanRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: SPACING.sm,
      paddingBottom: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.border,
      flexWrap: "wrap",
    },
    loanLabel: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
      flexShrink: 1,
    },
    loanValue: {
      fontSize: moderateScale(14),
      fontWeight: "700",
      color: COLORS.primaryLight,
      flexShrink: 1,
    },
    paymentRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 3,
      gap: SPACING.sm,
      flexWrap: "wrap",
    },
    paymentLabel: {
      fontSize: moderateScale(14),
      fontWeight: "700",
      color: COLORS.primary,
      flexShrink: 1,
    },
    paymentValue: {
      fontSize: moderateScale(isSmallPhone ? 17 : 19),
      fontWeight: "800",
      color: COLORS.primary,
    },
    optionsContainer: {
      gap: SPACING.sm,
    },
    option: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      paddingVertical: moderateScale(13),
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: COLORS.border,
      backgroundColor: COLORS.surface,
    },
    optionActive: {
      backgroundColor: COLORS.surfaceSecondary,
      borderColor: COLORS.primaryLight,
    },
    optionText: {
      flex: 1,
      fontSize: moderateScale(14),
      color: COLORS.textSecondary,
    },
    optionTextActive: {
      color: COLORS.primary,
      fontWeight: "700",
    },
    label: {
      fontSize: moderateScale(13),
      fontWeight: "600",
      color: COLORS.textSecondary,
      marginTop: 3,
      marginBottom: -4,
    },
    input: {
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.lg,
      paddingVertical: moderateScale(13),
      fontSize: moderateScale(15),
      color: COLORS.text,
      width: "100%",
    },
    nextButton: {
      backgroundColor: COLORS.primary,
      paddingVertical: moderateScale(16),
      paddingHorizontal: SPACING.lg,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: SPACING.sm,
      marginTop: SPACING.xs,
      ...SHADOWS.button,
    },
    nextButtonText: {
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
