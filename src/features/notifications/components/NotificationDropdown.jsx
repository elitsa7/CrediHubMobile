import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SPACING, RADIUS } from "../../../constants/theme";

const getNotificationIcon = (type) => {
  switch (type) {
    case "loan_approved":
      return { name: "checkmark-circle-outline", color: "#22A06B" };
    case "loan_rejected":
      return { name: "close-circle-outline", color: COLORS.danger };
    case "installment_reminder":
    case "installment_due":
    case "installment_overdue":
      return { name: "calendar-outline", color: "#3B82F6" };
    default:
      return { name: "notifications-outline", color: COLORS.primaryLight };
  }
};

export default function NotificationDropdown({
  notifications,
  unreadCount,
  onNotificationPress,
  onMarkAllRead,
  onClose,
}) {
  const unreadNotifications = notifications.filter(
    (notification) => !notification.is_read,
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Известия</Text>
          <Text style={styles.subtitle}>
            {unreadCount > 0
              ? `${unreadCount} непрочетени`
              : "Нямате нови известия"}
          </Text>
        </View>

        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={22} color={COLORS.primaryLight} />
        </TouchableOpacity>
      </View>

      {unreadCount > 0 && (
        <TouchableOpacity style={styles.markAllButton} onPress={onMarkAllRead}>
          <Text style={styles.markAllText}>Маркирай всички като прочетени</Text>
        </TouchableOpacity>
      )}

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={true}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
        {unreadNotifications.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="notifications-off-outline"
              size={32}
              color={COLORS.textSecondary}
            />
            <Text style={styles.emptyText}>Нямате непрочетени известия</Text>
          </View>
        ) : (
          unreadNotifications.map((notification) => {
            const icon = getNotificationIcon(notification.type);

            return (
              <TouchableOpacity
                key={notification.id}
                style={[styles.notification, styles.unreadNotification]}
                activeOpacity={0.7}
                onPress={() => onNotificationPress(notification)}
              >
                <View style={styles.iconContainer}>
                  <Ionicons name={icon.name} size={23} color={icon.color} />
                </View>

                <View style={styles.content}>
                  <Text style={styles.notificationTitle}>
                    {notification.title}
                  </Text>

                  <Text style={styles.body}>{notification.body}</Text>

                  <Text style={styles.date}>
                    {new Date(notification.created_at).toLocaleDateString(
                      "bg-BG",
                      {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    )}
                  </Text>
                </View>

                <View style={styles.unreadDot} />
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 340,
    maxWidth: "94%",
    maxHeight: 440,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  markAllButton: {
    alignSelf: "flex-end",
    paddingVertical: SPACING.sm,
  },
  markAllText: {
    fontSize: 11,
    color: COLORS.primaryLight,
    fontWeight: "600",
  },
  list: {
    maxHeight: 340,
    flexShrink: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  notification: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
  unreadNotification: {
    backgroundColor: COLORS.surfaceSecondary,
  },
  iconContainer: {
    width: 36,
    alignItems: "center",
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  notificationTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },
  body: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  date: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primaryLight,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
