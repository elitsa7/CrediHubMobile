import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS } from "../../../constants/theme";

export default function WelcomeCard() {
  const { isSmallPhone, cardPadding, moderateScale } = useResponsive();
  const router = useRouter();

  const styles = createStyles({
    isSmallPhone,
    cardPadding,
    moderateScale,
  });

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.brand}>CREDIHUB</Text>

        <Text style={styles.title}>Твоите цели.{"\n"}Нашата подкрепа.</Text>

        <Text style={styles.description}>
          Управлявай финансите си по-лесно. Направи следващата крачка към
          плановете си.
        </Text>
      </View>

      <Pressable
        style={styles.actionField}
        onPress={() => router.push("/calculator")}
      >
        <View style={styles.calculatorIcon}>
          <Ionicons name="calculator" size={24} color={COLORS.primary} />
        </View>

        <View style={styles.actionContent}>
          <Text style={styles.actionTitle}>Кредитен калкулатор</Text>
          <Text style={styles.actionSubtitle}>
            Пресметни месечната си вноска
          </Text>
        </View>

        <View style={styles.arrowButton}>
          <Ionicons
            name="arrow-forward-outline"
            size={moderateScale(isSmallPhone ? 25 : 30)}
            color="#BBD2FF"
          />
        </View>
      </Pressable>
    </View>
  );
}

const createStyles = ({ isSmallPhone, cardPadding, moderateScale }) =>
  StyleSheet.create({
    container: {
      backgroundColor: COLORS.primary,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      marginTop: isSmallPhone ? SPACING.sm : SPACING.lg,
      minHeight: isSmallPhone ? 270 : 290,
      justifyContent: "space-between",
      overflow: "hidden",
    },
    content: {
      width: "100%",
    },
    brand: {
      fontSize: 12,
      fontWeight: "800",
      color: "#BBD2FF",
      letterSpacing: 3,
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 23 : 26),
      fontWeight: "800",
      color: COLORS.surface,
      lineHeight: moderateScale(isSmallPhone ? 30 : 34),
      marginTop: isSmallPhone ? SPACING.sm : SPACING.lg,
      maxWidth: "100%",
      letterSpacing: 2,
    },
    description: {
      fontSize: moderateScale(isSmallPhone ? 14 : 15),
      color: "#C6D7F5",
      lineHeight: moderateScale(21),
      marginTop: isSmallPhone ? SPACING.sm : SPACING.lg,
      maxWidth: "100%",
    },
    actionField: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: COLORS.surfaceSecondary,
      borderRadius: RADIUS.lg,
      padding: SPACING.sm,
      marginTop: SPACING.xl,
    },
    calculatorIcon: {
      width: moderateScale(44),
      height: moderateScale(44),
      borderRadius: RADIUS.md,
      backgroundColor: "#D6E3FF",
      justifyContent: "center",
      alignItems: "center",
    },
    actionContent: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      marginLeft: SPACING.sm,
    },
    actionTitle: {
      fontSize: 16,
      fontWeight: "800",
      textAlign: "left",
      color: COLORS.primary,
    },
    actionSubtitle: {
      fontSize: 13,
      color: COLORS.textSecondary,
      marginTop: SPACING.xs,
    },
    arrowButton: {
      width: moderateScale(46),
      height: moderateScale(46),
      borderRadius: RADIUS.full,
      backgroundColor: COLORS.primary,
      justifyContent: "center",
      alignItems: "center",
    },
  });
