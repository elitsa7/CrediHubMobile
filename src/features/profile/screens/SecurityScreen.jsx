import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../auth/context/AuthContext";
import { supabase } from "../../../lib/supabase";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { useRouter } from "expo-router";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";
import { useResponsive } from "../../../utils/responsive";

export default function SecurityScreen() {
  const {
    isSmallPhone,
    horizontalPadding,
    cardPadding,
    moderateScale,
    sectionGap,
  } = useResponsive();

  const styles = createStyles({
    isSmallPhone,
    horizontalPadding,
    cardPadding,
    moderateScale,
    sectionGap,
  });

  const { user, biometricEnabled, enableBiometric, disableBiometric } =
    useAuth();

  const router = useRouter();

  const [newEmail, setNewEmail] = useState("");
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleBiometricToggle = async () => {
    if (biometricEnabled) {
      const result = await disableBiometric();

      if (result.success) {
        Alert.alert("Успех", "Face ID е изключен.");
      } else {
        Alert.alert("Грешка", result.message);
      }

      return;
    }

    const result = await enableBiometric();

    if (result.success) {
      Alert.alert("Успех", "Face ID е активиран.");
    } else {
      Alert.alert("Face ID", result.message);
    }
  };

  const handleUpdateEmail = async () => {
    const trimmedEmail = newEmail.trim();

    if (!trimmedEmail) {
      Alert.alert("Грешка", "Моля, въведи нов имейл адрес.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert("Грешка", "Въведи валиден имейл адрес.");
      return;
    }

    try {
      setIsUpdatingEmail(true);

      const {
        data: { user: currentUser },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (trimmedEmail.toLowerCase() === currentUser?.email?.toLowerCase()) {
        Alert.alert("Информация", "Този имейл вече е текущият ти адрес.");
        setNewEmail("");
        return;
      }

      const { error } = await supabase.auth.updateUser(
        { email: trimmedEmail },
        { emailRedirectTo: "credihub://callback" },
      );

      if (error) throw error;

      Alert.alert(
        "Потвърждение",
        "Изпратихме имейл за потвърждение. Провери новата си поща и следвай линка.",
      );

      setNewEmail("");
    } catch (error) {
      console.error("[SECURITY] Email update failed:", error.message);

      const message = error.message.includes("For security purposes")
        ? "Изпратена е скорошна заявка. Моля, изчакай малко и опитай отново."
        : error.message;

      Alert.alert("Грешка", message);
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Грешка", "Моля, попълни всички полета.");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert("Невалидна парола", "Паролата трябва да е поне 8 символа.");
      return;
    }

    if (!/[A-ZА-Я]/.test(newPassword)) {
      Alert.alert(
        "Невалидна парола",
        "Паролата трябва да съдържа главна буква.",
      );
      return;
    }

    if (!/[a-zа-я]/.test(newPassword)) {
      Alert.alert(
        "Невалидна парола",
        "Паролата трябва да съдържа малка буква.",
      );
      return;
    }

    if (!/[0-9]/.test(newPassword)) {
      Alert.alert("Невалидна парола", "Паролата трябва да съдържа цифра.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Грешка", "Новите пароли не съвпадат.");
      return;
    }

    if (newPassword === currentPassword) {
      Alert.alert("Грешка", "Новата парола трябва да е различна от текущата.");
      return;
    }

    if (!user?.email) {
      Alert.alert("Грешка", "Не успяхме да намерим имейла на профила.");
      return;
    }

    try {
      setIsUpdatingPassword(true);

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        throw new Error("Текущата парола е неправилна.");
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      await SecureStore.setItemAsync(
        "credihub_last_password_auth",
        String(Date.now()),
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      Alert.alert("Успех", "Паролата е променена успешно.");
    } catch (error) {
      console.error("[SECURITY] Password update failed:", error.message);
      Alert.alert("Грешка", error.message);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.mainContent}>
            <View style={styles.header}>
              <Pressable
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={24} color="#233D8B" />
              </Pressable>

              <View style={styles.headerText}>
                <Text style={styles.title}>Сигурност</Text>
              </View>
            </View>

            <View style={styles.infoBox}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={27}
                  color="#233D8B"
                />
              </View>

              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>Защити своя профил</Text>
                <Text style={styles.infoDescription}>
                  Поддържай данните си актуални и използвай сигурна парола.
                </Text>
              </View>
            </View>

            <Text style={styles.sectionHeading}>БИОМЕТРИЧНА ЗАЩИТА</Text>

            <View style={styles.settingsCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingIcon}>
                  <Ionicons name="scan-outline" size={24} color="#233D8B" />
                </View>

                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Face ID</Text>
                  <Text style={styles.settingValue}>
                    {biometricEnabled
                      ? "Активно – отключване с Face ID"
                      : "Използвай Face ID за достъп"}
                  </Text>
                </View>

                <Pressable
                  style={styles.actionButton}
                  onPress={handleBiometricToggle}
                >
                  <Text style={styles.actionText}>
                    {biometricEnabled ? "Изключи" : "Включи"}
                  </Text>
                </Pressable>
              </View>
            </View>

            <Text style={styles.sectionHeading}>ДАННИ ЗА ДОСТЪП</Text>

            <View style={styles.settingsCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingIcon}>
                  <Ionicons name="mail-outline" size={22} color="#233D8B" />
                </View>

                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Имейл адрес</Text>
                  <Text style={styles.settingValue} numberOfLines={1}>
                    {user?.email}
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    setShowEmailForm(!showEmailForm);
                    setShowPasswordForm(false);
                  }}
                  disabled={isUpdatingEmail}
                  style={styles.actionButton}
                >
                  <Text style={styles.actionText}>
                    {showEmailForm ? "Затвори" : "Промени"}
                  </Text>
                </Pressable>
              </View>

              {showEmailForm && (
                <View style={styles.form}>
                  <Text style={styles.label}>Нов имейл адрес</Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Въведи нов имейл"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={newEmail}
                    onChangeText={setNewEmail}
                    editable={!isUpdatingEmail}
                  />

                  <Pressable
                    style={styles.primaryButton}
                    onPress={handleUpdateEmail}
                    disabled={isUpdatingEmail}
                  >
                    {isUpdatingEmail ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryButtonText}>
                        Запази новия имейл
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}

              <View style={styles.separator} />

              <View style={styles.settingRow}>
                <View style={styles.settingIcon}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={22}
                    color="#233D8B"
                  />
                </View>

                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Парола</Text>
                  <Text style={styles.settingValue}>Промени паролата си</Text>
                </View>

                <Pressable
                  style={styles.actionButton}
                  onPress={() => {
                    setShowPasswordForm(!showPasswordForm);
                    setShowEmailForm(false);
                  }}
                >
                  <Text style={styles.actionText}>
                    {showPasswordForm ? "Затвори" : "Промени"}
                  </Text>
                </Pressable>
              </View>

              {showPasswordForm && (
                <View style={styles.form}>
                  <Text style={styles.label}>Текуща парола</Text>

                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="Въведи текущата парола"
                      secureTextEntry={!showCurrentPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      editable={!isUpdatingPassword}
                    />

                    <Pressable
                      onPress={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                      style={styles.eyeButton}
                    >
                      <Ionicons
                        name={
                          showCurrentPassword
                            ? "eye-off-outline"
                            : "eye-outline"
                        }
                        size={22}
                        color="#71809B"
                      />
                    </Pressable>
                  </View>

                  <Text style={styles.label}>Нова парола</Text>

                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="Въведи нова парола"
                      secureTextEntry={!showNewPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      editable={!isUpdatingPassword}
                    />

                    <Pressable
                      onPress={() => setShowNewPassword(!showNewPassword)}
                      style={styles.eyeButton}
                    >
                      <Ionicons
                        name={
                          showNewPassword ? "eye-off-outline" : "eye-outline"
                        }
                        size={22}
                        color="#71809B"
                      />
                    </Pressable>
                  </View>

                  <Text style={styles.label}>Повтори новата парола</Text>

                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="Повтори новата парола"
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      editable={!isUpdatingPassword}
                    />

                    <Pressable
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      style={styles.eyeButton}
                    >
                      <Ionicons
                        name={
                          showConfirmPassword
                            ? "eye-off-outline"
                            : "eye-outline"
                        }
                        size={22}
                        color="#71809B"
                      />
                    </Pressable>
                  </View>

                  <Text style={styles.passwordHint}>
                    Минимум 8 символа, главна и малка буква и цифра.
                  </Text>

                  <Pressable
                    style={styles.primaryButton}
                    onPress={handleUpdatePassword}
                    disabled={isUpdatingPassword}
                  >
                    {isUpdatingPassword ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryButtonText}>
                        Запази новата парола
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <Ionicons name="lock-closed" size={15} color="#71809B" />
        <Text style={styles.footerText}>Твоите данни са защитени</Text>
      </View>
    </SafeAreaView>
  );
}

const createStyles = ({
  isSmallPhone,
  horizontalPadding,
  cardPadding,
  moderateScale,
  sectionGap,
}) =>
  StyleSheet.create({
    mainContent: {
      gap: sectionGap,
    },
    keyboardArea: {
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },
    content: {
      flexGrow: 1,
      paddingHorizontal: horizontalPadding,
      paddingTop: moderateScale(SPACING.sm),
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.lg,
      marginBottom: SPACING.sm,
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 21 : 25),
      fontWeight: "800",
      color: COLORS.primary,
      flexShrink: 1,
      letterSpacing: 1,
    },
    backButton: {
      padding: SPACING.xs,
    },
    headerText: {
      flex: 1,
      gap: SPACING.xs,
      minWidth: 0,
    },
    infoBox: {
      backgroundColor: COLORS.primary,
      borderRadius: RADIUS.xl,
      padding: cardPadding,
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      marginBottom: SPACING.xs,
    },
    infoIcon: {
      width: 48,
      height: 48,
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      alignItems: "center",
      justifyContent: "center",
    },
    infoText: {
      flex: 1,
      gap: SPACING.xs,
      minWidth: 0,
    },
    infoTitle: {
      color: COLORS.surface,
      fontSize: moderateScale(16),
      fontWeight: "700",
      flexShrink: 1,
    },
    infoDescription: {
      color: "#DCE5FA",
      fontSize: moderateScale(12),
      lineHeight: moderateScale(18),
      flexShrink: 1,
    },
    sectionHeading: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(12),
      fontWeight: "800",
      letterSpacing: 1,
      marginLeft: SPACING.xs,
    },
    settingsCard: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.lg,
      paddingHorizontal: cardPadding,
      paddingVertical: SPACING.xs,
      ...SHADOWS.card,
    },
    separator: {
      height: 1,
      backgroundColor: COLORS.border,
      marginLeft: moderateScale(56),
    },
    settingRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: SPACING.lg,
      gap: SPACING.md,
    },
    settingIcon: {
      width: 44,
      height: 44,
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.surfaceSecondary,
      alignItems: "center",
      justifyContent: "center",
    },
    settingInfo: {
      flex: 1,
      gap: SPACING.xs,
      minWidth: 0,
    },
    settingTitle: {
      fontSize: moderateScale(15),
      fontWeight: "700",
      color: COLORS.primary,
      flexShrink: 1,
    },
    settingValue: {
      fontSize: moderateScale(12),
      color: COLORS.textSecondary,
      flexShrink: 1,
    },
    actionButton: {
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
    },
    actionText: {
      fontSize: moderateScale(13),
      fontWeight: "700",
      color: COLORS.primaryLight,
    },
    form: {
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.xl,
      gap: SPACING.md,
    },
    label: {
      fontSize: moderateScale(13),
      fontWeight: "700",
      color: COLORS.textSecondary,
      marginTop: SPACING.xs,
    },
    input: {
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      fontSize: moderateScale(14),
      color: COLORS.primary,
    },
    primaryButton: {
      backgroundColor: COLORS.primary,
      borderRadius: RADIUS.md,
      minHeight: 52,
      paddingVertical: SPACING.md,
      alignItems: "center",
      justifyContent: "center",
      marginTop: SPACING.sm,
      ...SHADOWS.button,
    },
    primaryButtonText: {
      color: COLORS.surface,
      fontSize: moderateScale(14),
      fontWeight: "700",
    },
    passwordInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: RADIUS.md,
    },
    passwordInput: {
      flex: 1,
      minWidth: 0,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      fontSize: moderateScale(14),
      color: COLORS.primary,
    },
    eyeButton: {
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
    },
    passwordHint: {
      fontSize: moderateScale(11),
      lineHeight: moderateScale(16),
      color: COLORS.textSecondary,
      marginTop: SPACING.xs,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
      paddingVertical: SPACING.lg,
      paddingHorizontal: horizontalPadding,
      backgroundColor: COLORS.background,
    },
    footerText: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(12),
      flexShrink: 1,
      textAlign: "center",
    },
  });
