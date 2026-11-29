import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS } from "../../../constants/theme";
export default function AppHeader() {
  const { isSmallPhone, moderateScale } = useResponsive();

  const styles = createStyles({
    isSmallPhone,
    moderateScale,
  });

  const router = useRouter();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../../../../assets/images/logo.png")}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <View style={styles.headerActions}>
          <View style={styles.actionButton}>
            <Ionicons
              name="notifications-outline"
              size={23}
              color={COLORS.primaryLight}
            />
            <View style={styles.notificationDot} />
          </View>
          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={0.7}
            onPress={() => router.push("/profile")}
          >
            <Ionicons
              name="person-outline"
              size={22}
              color={COLORS.primaryLight}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const createStyles = ({ isSmallPhone, moderateScale }) =>
  StyleSheet.create({
    container: {
      width: "100%",
      paddingTop: moderateScale(SPACING.xs),
      paddingBottom: moderateScale(SPACING.sm),
    },
    header: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: SPACING.sm,
    },
    brandText: {
      flex: 1,
      minWidth: 0,
      justifyContent: "center",
    },
    logoImage: {
      width: moderateScale(isSmallPhone ? 100 : 115),
      height: moderateScale(isSmallPhone ? 65 : 75),
      marginLeft: -5,
      alignSelf: "center",
    },
    headerActions: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
    },
    actionButton: {
      width: moderateScale(55),
      height: moderateScale(55),
      borderRadius: RADIUS.full,
      backgroundColor: COLORS.surfaceSecondary,
      justifyContent: "center",
      alignItems: "center",
      elevation: 2,
    },
    notificationDot: {
      position: "absolute",
      top: 10,
      right: 10,
      width: 9,
      height: 9,
      borderRadius: RADIUS.full,
      backgroundColor: COLORS.danger,
      borderWidth: 1.5,
      borderColor: COLORS.surfaceSecondary,
    },
  });
