import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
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
  const router = useRouter();

  const handleLogin = async () => {
    setErrorMessage("");

    if (!email.trim()) {
      console.warn("[AUTH] Email is empty");
      setErrorMessage("Моля, въведете имейл.");
      return;
    }

    if (!password) {
      console.warn("[AUTH] Password is empty");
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
      console.info("[AUTH] Login successful");
    } catch (error) {
      console.error("[AUTH] Unexpected login error:", error);

      setErrorMessage("Възникна проблем с връзката. Опитайте отново.");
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
          <Text style={styles.title}>CrediHub</Text>

          <Text style={styles.subtitle}>Добре дошли отново!</Text>

          <TextInput
            style={styles.input}
            placeholder="Имейл:"
            placeholderTextColor="#BDBDBD"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Парола:"
            placeholderTextColor="#BDBDBD"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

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
    title: {
      fontSize: moderateScale(isSmallPhone ? 32 : 36),
      fontWeight: "800",
      color: COLORS.primary,
      textAlign: "center",
      marginBottom: SPACING.sm,
      letterSpacing: -1,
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
    errorText: {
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
  });
