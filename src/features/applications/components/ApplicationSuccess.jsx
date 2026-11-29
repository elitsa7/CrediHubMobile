import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function ApplicationSuccess({ applicationId, result, onHome }) {
  const { isSmallPhone, cardPadding, moderateScale, sectionGap } =
    useResponsive();

  const styles = createStyles({
    isSmallPhone,
    cardPadding,
    moderateScale,
    sectionGap,
  });
  const isApproved = result?.status === "approved";
  const isRejected = result?.status === "rejected";
  const statusConfig = isApproved
    ? {
        title: "Кредитът е одобрен!",
        subtitle: "Поздравления! Заявката ти отговаря на условията.",
        status: "Одобрена заявка",
        icon: "checkmark-circle",
        color: "#16A36A",
      }
    : isRejected
      ? {
          title: "Заявката е отхвърлена",
          subtitle: "За съжаление заявката не отговаря на условията.",
          status: "Отхвърлена заявка",
          icon: "close-circle",
          color: "#DC2626",
        }
      : {
          title: "Заявката е изпратена!",
          subtitle: "Получихме успешно твоята заявка.",
          status: "В очакване на разглеждане",
          icon: "time",
          color: "#E5A000",
        };

  return (
    <View style={styles.container}>
      <View
        style={[styles.iconContainer, { backgroundColor: statusConfig.color }]}
      >
        <Ionicons name={statusConfig.icon} size={48} color="#FFFFFF" />
      </View>

      <Text style={styles.title}>{statusConfig.title}</Text>

      <Text style={styles.subtitle}>{statusConfig.subtitle}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Номер на заявката</Text>

        <Text selectable style={styles.applicationId}>
          {applicationId || "—"}
        </Text>

        <View style={styles.statusRow}>
          <View
            style={[styles.statusDot, { backgroundColor: statusConfig.color }]}
          />
          <Text style={styles.statusText}>{statusConfig.status}</Text>
        </View>

        {isRejected && result?.reason && (
          <View style={styles.reasonContainer}>
            <Text style={styles.reasonTitle}>Причина за отказа</Text>
            <Text style={styles.reasonText}>{result.reason}</Text>
          </View>
        )}

        {isApproved && (
          <View style={styles.reasonContainer}>
            <Text style={styles.reasonTitle}>Оценка на заявката</Text>
            <Text style={styles.reasonText}>{result.score}/100 точки</Text>
          </View>
        )}
      </View>

      <Pressable style={styles.button} onPress={onHome}>
        <Text style={styles.buttonText}>Към началната страница</Text>
        <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
      </Pressable>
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
      flex: 1,
      alignItems: "center",
      paddingTop: moderateScale(45),
      paddingBottom: SPACING.xxxl,
      paddingHorizontal: cardPadding,
      gap: sectionGap,
    },
    iconContainer: {
      width: moderateScale(96),
      height: moderateScale(96),
      borderRadius: RADIUS.full,
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 21 : 24),
      fontWeight: "800",
      color: COLORS.primary,
      textAlign: "center",
    },
    subtitle: {
      fontSize: moderateScale(14),
      lineHeight: moderateScale(22),
      color: COLORS.textSecondary,
      textAlign: "center",
      paddingHorizontal: SPACING.md,
    },
    card: {
      width: "100%",
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      gap: SPACING.md,
      marginTop: SPACING.sm,
      ...SHADOWS.card,
    },
    label: {
      fontSize: moderateScale(13),
      color: COLORS.textSecondary,
    },
    applicationId: {
      fontSize: moderateScale(14),
      fontWeight: "700",
      color: COLORS.primary,
    },
    statusRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      marginTop: 5,
      flexWrap: "wrap",
    },
    statusDot: {
      width: 9,
      height: 9,
      borderRadius: RADIUS.full,
    },
    statusText: {
      fontSize: moderateScale(13),
      fontWeight: "600",
      color: COLORS.textSecondary,
      flexShrink: 1,
    },
    reasonContainer: {
      borderTopWidth: 1,
      borderTopColor: COLORS.border,
      paddingTop: SPACING.md,
      gap: SPACING.sm,
    },
    reasonTitle: {
      fontSize: moderateScale(13),
      fontWeight: "700",
      color: COLORS.primary,
    },
    reasonText: {
      fontSize: moderateScale(13),
      lineHeight: moderateScale(20),
      color: COLORS.textSecondary,
    },
    button: {
      width: "100%",
      backgroundColor: COLORS.primary,
      paddingVertical: moderateScale(16),
      borderRadius: RADIUS.md,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.md,
      marginTop: SPACING.sm,
      ...SHADOWS.button,
    },
    buttonText: {
      color: COLORS.surface,
      fontSize: moderateScale(15),
      fontWeight: "700",
    },
  });
