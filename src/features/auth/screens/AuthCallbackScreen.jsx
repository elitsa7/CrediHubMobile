import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { supabase } from "../../../lib/supabase";
import { COLORS, SPACING, RADIUS } from "../../../constants/theme";

export default function AuthCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const hasProcessed = useRef(false);

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Потвърждаваме имейла ти...");

  useEffect(() => {
    if (hasProcessed.current) return;

    const handleCallback = async () => {
      hasProcessed.current = true;

      try {
        const code = Array.isArray(params.code) ? params.code[0] : params.code;

        if (!code) {
          throw new Error(
            "Липсва код за потвърждение. Възможно е линкът да е невалиден или изтекъл.",
          );
        }

        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) throw error;

        setStatus("success");
        setMessage("Имейлът ти е потвърден успешно!");

        console.info("[AUTH] Email confirmation successful");
      } catch (error) {
        console.error("[AUTH] Callback failed:", error.message);

        setStatus("error");
        setMessage(
          error.message || "Не успяхме да потвърдим имейла. Опитай отново.",
        );
      }
    };

    handleCallback();
  }, [params.code]);

  const handleContinue = () => {
    router.replace(status === "success" ? "/home" : "/login");
  };

  return (
    <View style={styles.container}>
      {status === "loading" ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : (
        <Image
          source={require("../../../../assets/images/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      )}

      <Text style={styles.title}>
        {status === "loading"
          ? "Потвърждение"
          : status === "success"
            ? "Добре дошъл в CrediHub!"
            : "Потвърждението неуспешно"}
      </Text>

      <Text style={styles.message}>{message}</Text>

      {status !== "loading" && (
        <TouchableOpacity style={styles.button} onPress={handleContinue}>
          <Text style={styles.buttonText}>
            {status === "success" ? "Към началния екран" : "Към вход"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xxl,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.primary,
    textAlign: "center",
    marginTop: SPACING.xl,
  },
  message: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: SPACING.md,
    lineHeight: 24,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    borderRadius: RADIUS.md,
    width: "100%",
    alignItems: "center",
    marginTop: SPACING.xxl,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: "700",
  },
});
