import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../../lib/supabase";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function LoginScreen() {
  const { isSmallPhone, isCompactHeight, horizontalPadding, moderateScale } =
    useResponsive();

  const styles = createStyles({
    isSmallPhone,
    isCompactHeight,
    horizontalPadding,
    moderateScale,
  });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    setErrorMessage("");

    if (!email.trim()) {
      setErrorMessage("Моля, въведете имейл.");
      return;
    }

    if (!password) {
      setErrorMessage("Моля, въведете парола.");
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        console.error("[AUTH] Login failed:", error.message);
        setErrorMessage("Имейлът или паролата са неправилни.");
        return;
      }

      if (!data?.user?.email_confirmed_at) {
        await supabase.auth.signOut();
        setErrorMessage("Моля, потвърдете имейла си преди вход.");
        return;
      }

      await SecureStore.setItemAsync(
        "credihub_last_password_auth",
        String(Date.now()),
      );

      console.info("[AUTH] Login successful");
    } catch (error) {
      console.error("[AUTH] Unexpected login error:", error);
      setErrorMessage("Възникна проблем с връзката. Опитайте отново.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMessage("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setErrorMessage("Първо въведете имейла си.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage("Въведете валиден имейл адрес.");
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: "credihub://reset-password",
        },
      );

      if (error) throw error;

      Alert.alert(
        "Проверете пощата си",
        "Ако съществува акаунт с този имейл адрес, ще получиш инструкции за възстановяване на паролата.",
      );
    } catch (error) {
      console.error("[AUTH] Password recovery failed:", error.message);

      setErrorMessage(
        "Не успяхме да изпратим линк за възстановяване. Опитайте отново.",
      );
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Image
            source={require("../../../../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.subtitle}>Добре дошли отново!</Text>

          <TextInput
            style={styles.input}
            placeholder="Имейл:"
            placeholderTextColor={COLORS.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <View style={styles.passwordInputContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Въведете парола"
              placeholderTextColor={COLORS.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
              hitSlop={8}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#71809B"
              />
            </Pressable>
          </View>

          <View style={styles.forgotPasswordContainer}>
            <TouchableOpacity
              onPress={handleForgotPassword}
              disabled={isLoading}
            >
              <Text style={styles.forgotPasswordText}>Забравена парола?</Text>
            </TouchableOpacity>
          </View>

          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? "Влизане..." : "Вход"}
            </Text>
          </TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Нямаш профил?</Text>

            <TouchableOpacity onPress={() => router.push("/register")}>
              <Text style={styles.registerLink}>Регистрирай се</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = ({
  isSmallPhone,
  isCompactHeight,
  horizontalPadding,
  moderateScale,
}) =>
  StyleSheet.create({
    keyboardContainer: {
      flex: 1,
      backgroundColor: COLORS.background,
    },
    scrollContainer: {
      flexGrow: 1,
      justifyContent: "center",
    },
    container: {
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: horizontalPadding,
      paddingVertical: isCompactHeight ? SPACING.xl : SPACING.xxxl,
      maxWidth: 560,
      width: "100%",
      alignSelf: "center",
    },
    logo: {
      width: moderateScale(250),
      height: moderateScale(110),
      alignSelf: "center",
      marginBottom: SPACING.sm,
    },
    subtitle: {
      fontSize: moderateScale(isSmallPhone ? 16 : 18),
      textAlign: "center",
      marginBottom: isCompactHeight ? SPACING.xl : SPACING.xxxl,
      color: COLORS.textSecondary,
    },
    input: {
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: RADIUS.md,
      padding: SPACING.lg,
      marginBottom: SPACING.md,
      fontSize: moderateScale(15),
      color: COLORS.primary,
      minHeight: 52,
    },
    passwordInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: RADIUS.md,
      marginBottom: SPACING.md,
    },
    passwordInput: {
      flex: 1,
      minWidth: 0,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.lg,
      fontSize: moderateScale(15),
      color: COLORS.primary,
      minHeight: 52,
    },
    eyeButton: {
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
    },
    forgotPasswordContainer: {
      alignItems: "flex-end",
      marginBottom: SPACING.md,
      marginTop: -SPACING.xs,
      paddingRight: SPACING.xs,
    },
    forgotPasswordText: {
      color: COLORS.primaryLight,
      fontSize: moderateScale(13),
      fontWeight: "600",
      textDecorationLine: "underline",
    },
    button: {
      backgroundColor: COLORS.primary,
      minHeight: 54,
      padding: SPACING.lg,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
      marginTop: SPACING.sm,
      ...SHADOWS.button,
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    buttonText: {
      color: COLORS.surface,
      fontSize: moderateScale(16),
      fontWeight: "800",
    },
    errorText: {
      textAlign: "center",
      color: COLORS.danger,
      fontSize: moderateScale(14),
      marginBottom: SPACING.md,
      marginLeft: SPACING.xs,
    },
    successText: {
      color: COLORS.success,
      fontSize: moderateScale(14),
      marginBottom: SPACING.md,
      marginLeft: SPACING.xs,
      textAlign: "center",
    },
    registerContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: isCompactHeight ? SPACING.lg : SPACING.xl,
      gap: SPACING.xs,
      flexWrap: "wrap",
    },
    registerText: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(14),
    },
    registerLink: {
      color: COLORS.primaryLight,
      fontSize: moderateScale(14),
      fontWeight: "800",
      textDecorationLine: "underline",
    },
    loginContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: isCompactHeight ? SPACING.lg : SPACING.xl,
      gap: SPACING.xs,
      flexWrap: "wrap",
    },
    loginText: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(14),
    },
    loginLink: {
      color: COLORS.primaryLight,
      fontSize: moderateScale(14),
      fontWeight: "800",
      textDecorationLine: "underline",
    },
  });
