import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { supabase } from "../../../lib/supabase";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function ResetPasswordScreen() {
  const { moderateScale, horizontalPadding } = useResponsive();
  const router = useRouter();
  const params = useLocalSearchParams();

  const hasProcessed = useRef(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (hasProcessed.current) return;

    const verifyRecoveryLink = async () => {
      hasProcessed.current = true;

      try {
        const code = Array.isArray(params.code) ? params.code[0] : params.code;

        if (!code) {
          throw new Error("Липсва код за възстановяване.");
        }

        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) throw error;

        setIsVerified(true);

        console.info("[AUTH] Recovery link verified successfully");
      } catch (error) {
        console.error("[AUTH] Recovery verification failed:", error.message);

        setErrorMessage("Линкът е невалиден или е изтекъл. Заявете нов линк.");
      } finally {
        setIsVerifying(false);
      }
    };

    verifyRecoveryLink();
  }, [params.code]);

  const handleUpdatePassword = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    if (password.length < 8) {
      setErrorMessage("Паролата трябва да бъде поне 8 символа.");
      return;
    }

    if (!/[A-ZА-Я]/.test(password)) {
      setErrorMessage("Паролата трябва да съдържа главна буква.");
      return;
    }

    if (!/[a-zа-я]/.test(password)) {
      setErrorMessage("Паролата трябва да съдържа малка буква.");
      return;
    }

    if (!/[0-9]/.test(password)) {
      setErrorMessage("Паролата трябва да съдържа цифра.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Паролите не съвпадат.");
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setSuccessMessage("Паролата е променена успешно!");

      console.info("[AUTH] Password updated successfully");
    } catch (error) {
      console.error("[AUTH] Password update failed:", error.message);

      setErrorMessage("Неуспешна промяна на паролата. Опитайте отново.");
    } finally {
      setIsLoading(false);
    }
  };

  const styles = createStyles({ moderateScale, horizontalPadding });

  if (isVerifying) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.infoText}>Проверяваме линка...</Text>
      </View>
    );
  }

  if (!isVerified) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Линкът е невалиден</Text>

        <Text style={styles.subtitle}>{errorMessage}</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace("/login")}
        >
          <Text style={styles.buttonText}>Обратно към входа</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (successMessage) {
    return (
      <View style={styles.container}>
        <Text style={styles.successIcon}>✓</Text>

        <Text style={styles.title}>Успешна промяна!</Text>

        <Text style={styles.subtitle}>{successMessage}</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace("/home")}
        >
          <Text style={styles.buttonText}>Към началния екран</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Нова парола</Text>

      <Text style={styles.subtitle}>
        Въведете новата си парола за CrediHub.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Нова парола"
        placeholderTextColor="#BDBDBD"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TextInput
        style={styles.input}
        placeholder="Потвърдете новата парола"
        placeholderTextColor="#BDBDBD"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleUpdatePassword}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? "Запазване..." : "Запази новата парола"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = ({ moderateScale, horizontalPadding }) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: horizontalPadding,
      backgroundColor: COLORS.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: COLORS.background,
    },
    title: {
      fontSize: moderateScale(30),
      fontWeight: "800",
      color: COLORS.primary,
      textAlign: "center",
      marginBottom: SPACING.sm,
    },
    subtitle: {
      fontSize: moderateScale(15),
      color: COLORS.textSecondary,
      textAlign: "center",
      marginBottom: SPACING.xxl,
      lineHeight: 24,
    },
    infoText: {
      marginTop: SPACING.md,
      color: COLORS.textSecondary,
    },
    successIcon: {
      fontSize: 64,
      color: COLORS.success,
      fontWeight: "800",
      textAlign: "center",
      marginBottom: SPACING.lg,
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
      fontWeight: "700",
    },
    errorText: {
      color: COLORS.danger,
      fontSize: moderateScale(14),
      textAlign: "center",
      marginTop: SPACING.md,
      marginBottom: SPACING.md,
    },
  });
