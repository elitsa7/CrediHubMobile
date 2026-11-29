import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../auth/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../../lib/supabase";
import { useResponsive } from "../../../utils/responsive";
import { useCallback, useState } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function ProfileScreen() {
  const { isSmallPhone, horizontalPadding, moderateScale, cardPadding } =
    useResponsive();

  const styles = createStyles({
    isSmallPhone,
    horizontalPadding,
    moderateScale,
    cardPadding,
  });
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const displayName = profile?.full_name || "Потребител";
  const initials = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((name) => name[0].toUpperCase())
    .filter((_, index, array) => index === 0 || index === array.length - 1)
    .join("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const router = useRouter();
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadProfile = async () => {
        try {
          setIsLoading(true);
          setError(null);

          const { data, error } = await supabase
            .from("profiles")
            .select("full_name, phone, avatar_url")
            .eq("id", user?.id)
            .single();

          if (error) throw error;

          if (isActive) {
            setProfile(data);
            setError(null);
          }
        } catch (error) {
          console.error("[PROFILE] Failed to load:", error.message);

          if (isActive) {
            setError("Не успяхме да заредим профила.");
          }
        } finally {
          if (isActive) {
            setIsLoading(false);
          }
        }
      };

      if (user?.id) {
        loadProfile();
      }

      return () => {
        isActive = false;
      };
    }, [user?.id, reload]),
  );

  const handleLogout = () => {
    Alert.alert("Изход от профила", "Сигурни ли сте, че искате да излезете?", [
      {
        text: "Отказ",
        style: "cancel",
      },
      {
        text: "Изход",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
          } catch (error) {
            console.error("[PROFILE] Failed to logout:", error.message);
            Alert.alert("Грешка.", "Неуспешно излизане от профила.");
          }
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#233D8B" />
          <Text style={styles.loadingText}>Зареждане на профила...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle-outline" size={40} color="#DC2626" />

          <Text style={styles.loadingText}>{error}</Text>

          <Text
            style={styles.retryButton}
            onPress={() => setReload((previous) => previous + 1)}
          >
            Опитай отново
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Моят профил</Text>
      </View>

      <Pressable style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            {profile?.avatar_url ? (
              <Image
                source={{ uri: profile.avatar_url }}
                style={styles.avatar}
              />
            ) : (
              <Text style={styles.initials}>{initials}</Text>
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
              {displayName}
            </Text>
            <Text style={styles.email} numberOfLines={1} ellipsizeMode="tail">
              {user?.email}
            </Text>
          </View>
        </View>

        <View style={styles.profileDetails}>
          <Ionicons name="phone-portrait-outline" size={18} color="#64748B" />
          <Text style={styles.phone}>
            {profile?.phone || "Няма добавен телефон"}
          </Text>
        </View>
      </Pressable>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Моят акаунт</Text>
        <View style={styles.menuGroup}>
          <Pressable
            style={styles.menuItem}
            onPress={() => router.push("/edit-profile")}
          >
            <Ionicons name="person-outline" size={22} color="#233D8B" />
            <View style={styles.menuText}>
              <Text style={styles.menuTitle}>Лични данни</Text>
              <Text style={styles.menuDescription}>
                Управление на личната информация
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </Pressable>

          <View style={styles.menuDivider} />

          <Pressable
            style={styles.menuItem}
            onPress={() => router.push("/security")}
          >
            <Ionicons name="lock-closed-outline" size={22} color="#233D8B" />
            <View style={styles.menuText}>
              <Text style={styles.menuTitle}>Сигурност и парола</Text>
              <Text style={styles.menuDescription}>
                Управление на сигурността и паролата
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </Pressable>
        </View>
      </View>
      <View style={styles.logoutSection}>
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={21} color="#DC2626" />
          <Text style={styles.logoutText}>Изход от профила</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const createStyles = ({
  isSmallPhone,
  horizontalPadding,
  moderateScale,
  cardPadding,
}) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
      paddingHorizontal: horizontalPadding,
      paddingTop: moderateScale(isSmallPhone ? SPACING.lg : SPACING.xl),
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.md,
      marginBottom: moderateScale(isSmallPhone ? SPACING.lg : SPACING.xl),
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 23 : 26),
      fontWeight: "800",
      color: COLORS.primary,
      letterSpacing: 2,
    },
    profileCard: {
      backgroundColor: COLORS.surface,
      padding: cardPadding,
      borderRadius: RADIUS.xl,
      marginBottom: moderateScale(SPACING.xl),
      width: "100%",
      maxWidth: 600,
      alignSelf: "center",
      ...SHADOWS.card,
    },
    profileHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: moderateScale(isSmallPhone ? SPACING.sm : SPACING.md),
    },
    avatar: {
      width: moderateScale(isSmallPhone ? 54 : 64),
      height: moderateScale(isSmallPhone ? 54 : 64),
      borderRadius: RADIUS.full,
      backgroundColor: COLORS.surfaceSecondary,
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden",
    },
    initials: {
      fontSize: moderateScale(isSmallPhone ? 17 : 20),
      fontWeight: "800",
      color: COLORS.primary,
    },
    profileInfo: {
      flex: 1,
      gap: SPACING.sm,
      minWidth: 0,
    },
    profileDetails: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      marginTop: SPACING.lg,
      paddingTop: SPACING.md,
      borderTopWidth: 1,
      borderTopColor: COLORS.border,
    },
    name: {
      fontSize: moderateScale(isSmallPhone ? 15 : 17),
      fontWeight: "800",
      color: COLORS.primary,
      letterSpacing: 0.2,
      flexShrink: 1,
    },
    email: {
      fontSize: moderateScale(isSmallPhone ? 12 : 13),
      fontWeight: "500",
      color: COLORS.textSecondary,
      flexShrink: 1,
    },
    phone: {
      fontSize: moderateScale(isSmallPhone ? 14 : 15),
      fontWeight: "600",
      color: COLORS.primaryLight,
      letterSpacing: 0.3,
    },
    section: {
      marginTop: moderateScale(isSmallPhone ? SPACING.sm : SPACING.md),
      width: "100%",
      maxWidth: 600,
      alignSelf: "center",
    },
    sectionTitle: {
      fontSize: moderateScale(isSmallPhone ? 16 : 18),
      fontWeight: "700",
      color: COLORS.primary,
      marginBottom: moderateScale(isSmallPhone ? SPACING.sm : SPACING.md),
      letterSpacing: 1,
    },
    menuItem: {
      backgroundColor: COLORS.surface,
      padding: moderateScale(isSmallPhone ? 14 : 18),
      borderRadius: RADIUS.md,
      flexDirection: "row",
      alignItems: "center",
    },
    menuText: {
      flex: 1,
      marginLeft: moderateScale(isSmallPhone ? SPACING.sm : SPACING.md),
      minWidth: 0,
    },
    menuTitle: {
      fontSize: moderateScale(isSmallPhone ? 14 : 15),
      fontWeight: "600",
      color: COLORS.primary,
    },
    menuDescription: {
      fontSize: moderateScale(isSmallPhone ? 11 : 12),
      color: COLORS.textSecondary,
      marginTop: SPACING.xs,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      marginTop: SPACING.md,
      fontSize: moderateScale(isSmallPhone ? 13 : 14),
      color: COLORS.primary,
    },
    retryButton: {
      marginTop: SPACING.lg,
      fontSize: moderateScale(15),
      fontWeight: "700",
      color: COLORS.primaryLight,
      padding: SPACING.md,
    },
    menuGroup: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.md,
      overflow: "hidden",
      ...SHADOWS.card,
    },
    menuDivider: {
      height: 1,
      backgroundColor: COLORS.border,
      marginHorizontal: moderateScale(isSmallPhone ? 14 : 18),
    },
    logoutSection: {
      marginTop: "auto",
    },
    logoutButton: {
      backgroundColor: COLORS.surface,
      padding: moderateScale(isSmallPhone ? 14 : 18),
      borderRadius: RADIUS.md,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
      borderWidth: 1,
      borderColor: "#FECACA",
    },
    logoutText: {
      color: COLORS.danger,
      fontSize: moderateScale(isSmallPhone ? 14 : 15),
      fontWeight: "700",
    },
  });
