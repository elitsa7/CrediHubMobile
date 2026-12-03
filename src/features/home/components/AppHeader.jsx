import { View, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS } from "../../../constants/theme";
import { useNotifications } from "../../notifications/hooks/useNotifications";
import NotificationDropdown from "../../notifications/components/NotificationDropdown";
import { useState } from "react";

export default function AppHeader() {
  const { isSmallPhone, moderateScale } = useResponsive();
  const router = useRouter();

  const [showNotifications, setShowNotifications] = useState(false);

  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();

  const styles = createStyles({
    isSmallPhone,
    moderateScale,
  });

  const handleNotificationPress = async (notification) => {
    const success = await markAsRead(notification.id);

    if (!success) {
      return;
    }

    setShowNotifications(false);

    const loanId = notification.data?.loanId;

    switch (notification.type) {
      case "loan_approved":
      case "installment_reminder":
      case "installment_due":
      case "installment_overdue":
        if (loanId) {
          router.push(`/loans/${loanId}`);
        } else {
          router.push("/loans");
        }
        break;

      case "loan_rejected":
        router.push("/calculator");
        break;

      default:
        break;
    }
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../../../../assets/images/logo.png")}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={0.7}
            onPress={() => setShowNotifications((current) => !current)}
          >
            <Ionicons
              name="notifications-outline"
              size={23}
              color={COLORS.primaryLight}
            />

            {unreadCount > 0 && <View style={styles.notificationDot} />}
          </TouchableOpacity>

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

      {showNotifications && (
        <View style={styles.dropdownPosition}>
          <NotificationDropdown
            notifications={notifications}
            unreadCount={unreadCount}
            onNotificationPress={handleNotificationPress}
            onMarkAllRead={handleMarkAllRead}
            onClose={() => setShowNotifications(false)}
          />
        </View>
      )}
    </View>
  );
}

const createStyles = ({ isSmallPhone, moderateScale }) =>
  StyleSheet.create({
    container: {
      width: "100%",
      paddingTop: moderateScale(SPACING.xs),
      position: "relative",
      zIndex: 1000,
      elevation: 10,
      overflow: "visible",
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
    dropdownPosition: {
      position: "absolute",
      top: moderateScale(65),
      right: 0,
      alignItems: "flex-end",
      zIndex: 1001,
      elevation: 15,
    },
  });
