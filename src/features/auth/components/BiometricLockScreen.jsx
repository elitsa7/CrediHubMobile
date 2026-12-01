import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, SPACING, RADIUS, SHADOWS } from "../../../constants/theme";

export default function BiometricLockScreen() {
  const {
    session,
    isUnlocking,
    requiresPassword,
    unlockWithBiometrics,
    unlockWithPassword,
  } = useAuth();

  const { isSmallPhone, isCompactHeight, horizontalPadding, moderateScale } =
    useResponsive();
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const hasStartedAuthentication = useRef(false);

  const passwordMode = requiresPassword || showPassword;

  const handleBiometricUnlock = useCallback(async () => {
    setErrorMessage("");

    const result = await unlockWithBiometrics();

    if (!result.success && !result.cancelled) {
      setErrorMessage(
        result.message || "Face ID отключването не беше успешно.",
      );

      if (result.requiresPassword) {
        setShowPassword(true);
      }
    }
  }, [unlockWithBiometrics]);

  useEffect(() => {
    if (!requiresPassword && !hasStartedAuthentication.current) {
      hasStartedAuthentication.current = true;
      handleBiometricUnlock();
    }
  }, [requiresPassword, handleBiometricUnlock]);

  const handlePasswordUnlock = async () => {
    if (!password.trim()) {
      setErrorMessage("Моля, въведи паролата си.");
      return;
    }

    setErrorMessage("");

    const result = await unlockWithPassword(password);

    if (result.success) {
      setPassword("");
      return;
    }

    setErrorMessage(result.message || "Невалидна парола. Опитай отново.");
  };

  const handleShowPassword = () => {
    setShowPassword(true);
    setErrorMessage("");
  };

  const handleShowFaceId = () => {
    setShowPassword(false);
    setErrorMessage("");
  };

  const styles = createStyles({
    isSmallPhone,
    isCompactHeight,
    horizontalPadding,
    moderateScale,
  });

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

          {passwordMode ? (
            <>
              <View style={styles.emailField}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={COLORS.textSecondary}
                />
                <Text style={styles.emailText}>
                  {session?.user?.email || ""}
                </Text>
              </View>

              <View style={styles.passwordField}>
                <TextInput
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Парола:"
                  placeholderTextColor="#BDBDBD"
                  secureTextEntry={!passwordVisible}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isUnlocking}
                  returnKeyType="done"
                  onSubmitEditing={handlePasswordUnlock}
                />

                <Pressable
                  onPress={() => setPasswordVisible((value) => !value)}
                  hitSlop={10}
                >
                  <Ionicons
                    name={passwordVisible ? "eye-off-outline" : "eye-outline"}
                    size={21}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>

              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}

              <TouchableOpacity
                style={[styles.button, isUnlocking && styles.buttonDisabled]}
                onPress={handlePasswordUnlock}
                disabled={isUnlocking}
              >
                <Text style={styles.buttonText}>
                  {isUnlocking ? "Проверка..." : "Отключи"}
                </Text>
              </TouchableOpacity>

              {!requiresPassword ? (
                <Pressable
                  onPress={handleShowFaceId}
                  style={styles.alternativeButton}
                >
                  <Text style={styles.alternativeButtonText}>
                    Използвай Face ID
                  </Text>
                </Pressable>
              ) : null}
            </>
          ) : (
            <>
              <View style={styles.faceIdContainer}>
                <Ionicons
                  name="scan"
                  size={moderateScale(42)}
                  color={COLORS.primary}
                />

                <Text style={styles.faceIdTitle}>Отключи с Face ID</Text>

                <Text style={styles.faceIdDescription}>
                  Потвърди самоличността си, за да продължиш.
                </Text>
              </View>

              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}

              <TouchableOpacity
                style={[styles.button, isUnlocking && styles.buttonDisabled]}
                onPress={handleBiometricUnlock}
                disabled={isUnlocking}
              >
                {isUnlocking ? (
                  <ActivityIndicator color={COLORS.surface} />
                ) : (
                  <Text style={styles.buttonText}>Опитай отново</Text>
                )}
              </TouchableOpacity>

              <Pressable
                onPress={handleShowPassword}
                style={styles.alternativeButton}
                disabled={isUnlocking}
              >
                <Text style={styles.alternativeButtonText}>
                  Използвай парола вместо Face ID
                </Text>
              </Pressable>
            </>
          )}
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
    emailField: {
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: RADIUS.md,
      padding: SPACING.lg,
      marginBottom: SPACING.md,
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    emailText: {
      flex: 1,
      color: COLORS.textSecondary,
      fontSize: moderateScale(15),
    },
    passwordField: {
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.lg,
      marginBottom: SPACING.md,
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
    },
    passwordInput: {
      flex: 1,
      minHeight: 50,
      fontSize: moderateScale(15),
      color: COLORS.primary,
    },
    faceIdContainer: {
      alignItems: "center",
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.md,
      padding: SPACING.xl,
      marginBottom: SPACING.md,
      ...SHADOWS.card,
    },
    faceIdTitle: {
      marginTop: SPACING.md,
      color: COLORS.text,
      fontSize: moderateScale(18),
      fontWeight: "700",
    },
    faceIdDescription: {
      marginTop: SPACING.xs,
      color: COLORS.textSecondary,
      fontSize: moderateScale(14),
      textAlign: "center",
    },
    attemptsText: {
      marginTop: SPACING.md,
      color: COLORS.textSecondary,
      fontSize: moderateScale(13),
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
    alternativeButton: {
      alignItems: "center",
      paddingVertical: SPACING.md,
      marginTop: SPACING.sm,
    },
    alternativeButtonText: {
      color: COLORS.primaryLight,
      fontSize: moderateScale(14),
      fontWeight: "800",
      textDecorationLine: "underline",
      textAlign: "center",
    },
    errorText: {
      color: COLORS.danger,
      fontSize: moderateScale(14),
      marginBottom: SPACING.md,
      marginLeft: SPACING.xs,
      textAlign: "center",
    },
  });
