import { createContext, useContext, useEffect, useState, useRef } from "react";
import { AppState } from "react-native";
import { supabase } from "../../../lib/supabase";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import {
  registerPushNotifications,
  deactivatePushNotifications,
} from "../../notifications/services/pushNotificationService";

const AuthContext = createContext(null);
const BIOMETRIC_KEY = "credihub_biometric_enabled";
const LAST_PASSWORD_AUTH_KEY = "credihub_last_password_auth";
const PASSWORD_AUTH_VALIDITY_DAYS = 30;
const PASSWORD_AUTH_VALIDITY_MS =
  PASSWORD_AUTH_VALIDITY_DAYS * 24 * 60 * 60 * 1000;
const hasFaceRecognition = async () => {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();

  if (!hasHardware) {
    return false;
  }

  const supportedTypes =
    await LocalAuthentication.supportedAuthenticationTypesAsync();

  return supportedTypes.includes(
    LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
  );
};

const isPasswordAuthExpired = async () => {
  const lastPasswordAuthValue = await SecureStore.getItemAsync(
    LAST_PASSWORD_AUTH_KEY,
  );

  const lastPasswordAuth = Number(lastPasswordAuthValue);

  if (!lastPasswordAuth || !Number.isFinite(lastPasswordAuth)) {
    return true;
  }

  return Date.now() - lastPasswordAuth >= PASSWORD_AUTH_VALIDITY_MS;
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricLoading, setBiometricLoading] = useState(true);
  const [isAppLocked, setIsAppLocked] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const appState = useRef(AppState.currentState);
  const initialLockEvaluated = useRef(false);

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          console.error("[AUTH] Session check failed:", error.message);
        }

        const biometricValue = await SecureStore.getItemAsync(BIOMETRIC_KEY);

        let currentSession = data?.session ?? null;

        if (currentSession && !currentSession.user?.email_confirmed_at) {
          console.warn("[AUTH] Unconfirmed user session rejected");

          await supabase.auth.signOut();
          currentSession = null;
        }

        const isBiometricEnabled = biometricValue === "true";

        const passwordAuthExpired = await isPasswordAuthExpired();

        if (!isMounted) return;

        const biometricProtectionActive =
          Boolean(currentSession) && isBiometricEnabled;

        const mustUsePassword =
          biometricProtectionActive && passwordAuthExpired;

        setSession(currentSession);
        setBiometricEnabled(isBiometricEnabled);
        setRequiresPassword(mustUsePassword);

        setIsAppLocked(biometricProtectionActive);

        initialLockEvaluated.current = true;

        console.info("[AUTH] Initialization successful");
      } catch (error) {
        console.error("[AUTH] Initialization failed:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
          setBiometricLoading(false);
        }
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!isMounted) return;

      if (newSession && !newSession.user?.email_confirmed_at) {
        console.warn("[AUTH] Unconfirmed session rejected");

        setSession(null);

        Promise.resolve().then(() => supabase.auth.signOut());

        return;
      }

      console.info("[AUTH] Session state changed:", event);
      setSession(newSession);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isLoading || !session?.user?.id) return;

    const registerDevice = async () => {
      const result = await registerPushNotifications(session.user.id);

      if (!result.success) {
        console.warn("[PUSH] Registration:", result.message);
      }
    };

    registerDevice();
  }, [isLoading, session?.user?.id]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextState) => {
        const previousState = appState.current;

        const returnedToForeground =
          previousState !== "active" && nextState === "active";

        appState.current = nextState;

        if (
          returnedToForeground &&
          initialLockEvaluated.current &&
          session &&
          biometricEnabled
        ) {
          console.info("[AUTH] App returned to foreground - locking");

          setIsAppLocked(true);

          try {
            const passwordExpired = await isPasswordAuthExpired();

            if (passwordExpired) {
              setRequiresPassword(true);
            }
          } catch (error) {
            console.error("[AUTH] Password date check failed:", error);
            setRequiresPassword(true);
          }
        }
      },
    );

    return () => subscription.remove();
  }, [session, biometricEnabled]);

  const enableBiometric = async () => {
    if (!session) {
      return {
        success: false,
        message: "Трябва първо да влезеш в профила си.",
      };
    }

    try {
      const supportsFace = await hasFaceRecognition();

      if (!supportsFace) {
        return {
          success: false,
          message: "Това устройство не поддържа Face ID.",
        };
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!isEnrolled) {
        return {
          success: false,
          message:
            "Няма регистрирано лице. Настрой Face ID от настройките на устройството.",
        };
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Потвърди самоличността си",
        cancelLabel: "Отказ",
        disableDeviceFallback: true,
      });

      if (!result.success) {
        return {
          success: false,
          message: "Биометричното потвърждение не беше успешно.",
        };
      }

      await SecureStore.setItemAsync(BIOMETRIC_KEY, "true");

      setRequiresPassword(false);
      setBiometricEnabled(true);

      return { success: true };
    } catch (error) {
      console.error("[AUTH] Biometric enable failed:", error);

      return {
        success: false,
        message: "Възникна грешка при активиране на Face ID.",
      };
    }
  };

  const disableBiometric = async () => {
    try {
      await SecureStore.deleteItemAsync(BIOMETRIC_KEY);

      setRequiresPassword(false);
      setBiometricEnabled(false);

      return { success: true };
    } catch (error) {
      console.error("[AUTH] Biometric disable failed:", error);

      return {
        success: false,
        message: "Не успяхме да изключим Face ID.",
      };
    }
  };

  const unlockWithBiometrics = async () => {
    if (!session || !biometricEnabled || isUnlocking || requiresPassword) {
      return { success: false };
    }

    try {
      setIsUnlocking(true);

      const supportsFace = await hasFaceRecognition();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!supportsFace || !isEnrolled) {
        setRequiresPassword(true);

        return {
          success: false,
          requiresPassword: true,
          message: "Face ID не е налично. Продължи с паролата си.",
        };
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Отключи CrediHub",
        cancelLabel: "Отказ",
        disableDeviceFallback: true,
      });

      if (result.success) {
        setRequiresPassword(false);
        setIsAppLocked(false);

        return { success: true };
      }

      const cancelledErrors = ["user_cancel", "system_cancel", "app_cancel"];

      if (cancelledErrors.includes(result.error)) {
        return {
          success: false,
          cancelled: true,
        };
      }

      const deviceLockout = result.error === "lockout";

      if (deviceLockout) {
        setRequiresPassword(true);
      }

      return {
        success: false,
        requiresPassword: deviceLockout,
        message: deviceLockout
          ? "Face ID е временно блокирано. Продължи с паролата си."
          : "Биометричното удостоверяване не беше успешно. Опитай отново.",
      };
    } catch (error) {
      console.error("[AUTH] Biometric unlock failed:", error);

      return {
        success: false,
        message: "Възникна грешка при отключване.",
      };
    } finally {
      setIsUnlocking(false);
    }
  };

  const unlockWithPassword = async (password) => {
    if (!session?.user?.email || !password?.trim()) {
      return {
        success: false,
        message: "Въведи паролата си.",
      };
    }

    try {
      setIsUnlocking(true);

      const { error } = await supabase.auth.signInWithPassword({
        email: session.user.email,
        password,
      });

      if (error) {
        return {
          success: false,
          message: "Невалидна парола. Опитай отново.",
        };
      }

      await SecureStore.setItemAsync(
        LAST_PASSWORD_AUTH_KEY,
        String(Date.now()),
      );

      setRequiresPassword(false);
      setIsAppLocked(false);

      return { success: true };
    } catch (error) {
      console.error("[AUTH] Password verification failed:", error);

      return {
        success: false,
        message: "Възникна грешка при проверката на паролата.",
      };
    } finally {
      setIsUnlocking(false);
    }
  };

  const logout = async () => {
    console.info("[AUTH] Logging out...");

    const userId = session?.user?.id;

    if (userId) {
      const pushResult = await deactivatePushNotifications(userId);

      if (!pushResult.success) {
        console.warn("[PUSH] Deactivation failed:", pushResult.message);
      }
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("[AUTH] Logout failed:", error.message);
      throw error;
    }

    await SecureStore.deleteItemAsync(BIOMETRIC_KEY);
    await SecureStore.deleteItemAsync(LAST_PASSWORD_AUTH_KEY);

    setRequiresPassword(false);
    setBiometricEnabled(false);
    setIsAppLocked(false);

    console.info("[AUTH] Logout successful");
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        logout,

        biometricEnabled,
        biometricLoading,
        enableBiometric,
        disableBiometric,

        isAppLocked,
        isUnlocking,
        unlockWithBiometrics,

        requiresPassword,
        unlockWithPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
