import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../../lib/supabase";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function ResetPasswordScreen() {
  const { isSmallPhone, isCompactHeight, moderateScale, horizontalPadding } =
    useResponsive();

  const router = useRouter();
  const params = useLocalSearchParams();
  const hasProcessed = useRef(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isVerifying, setIsVerifying] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const styles = createStyles({
    isSmallPhone,
    isCompactHeight,
    moderateScale,
    horizontalPadding,
  });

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

  if (isVerifying) {
    return (
      <View style={styles.loadingContainer}>
        <Image
          source={require("../../../../assets/images/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.infoText}>Проверяваме линка...</Text>
      </View>
    );
  }

  if (!isVerified) {
    return (
      <View style={styles.centeredContainer}>
        <Image
          source={require("../../../../assets/images/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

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
      <View style={styles.centeredContainer}>
        <Image
          source={require("../../../../assets/images/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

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

          <Text style={styles.title}>Създай нова парола</Text>

          <Text style={styles.subtitle}>
            Въведи новата си парола, за да възстановиш достъпа до CrediHub.
          </Text>

          <View style={styles.passwordInputContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Нова парола"
              placeholderTextColor="#BDBDBD"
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

          <View style={styles.passwordInputContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Потвърди новата парола"
              placeholderTextColor="#BDBDBD"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Pressable
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              style={styles.eyeButton}
              hitSlop={8}
            >
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#71809B"
              />
            </Pressable>
          </View>

          <Text style={styles.passwordHint}>
            Паролата трябва да съдържа поне 8 символа, главна и малка буква и
            цифра.
          </Text>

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
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = ({
  isSmallPhone,
  isCompactHeight,
  moderateScale,
  horizontalPadding,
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
    centeredContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: horizontalPadding,
      backgroundColor: COLORS.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: COLORS.background,
    },
    logo: {
      width: moderateScale(250),
      height: moderateScale(110),
      alignSelf: "center",
      marginBottom: SPACING.sm,
    },
    title: {
      fontSize: moderateScale(isSmallPhone ? 25 : 30),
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
      fontSize: moderateScale(14),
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
    passwordHint: {
      color: COLORS.textSecondary,
      fontSize: moderateScale(12),
      lineHeight: 19,
      marginBottom: SPACING.md,
      marginLeft: SPACING.xs,
    },
    button: {
      backgroundColor: COLORS.primary,
      minHeight: 54,
      padding: SPACING.lg,
      borderRadius: RADIUS.md,
      alignItems: "center",
      justifyContent: "center",
      marginTop: SPACING.sm,
      width: "100%",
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
      color: COLORS.danger,
      fontSize: moderateScale(14),
      textAlign: "center",
      marginBottom: SPACING.md,
    },
  });
