import { Stack } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { StripeProvider } from "@stripe/stripe-react-native";
import { AuthProvider, useAuth } from "../features/auth/context/AuthContext";
import BiometricLockScreen from "../features/auth/components/BiometricLockScreen";
import { COLORS } from "../constants/theme";
import { StatusBar } from "expo-status-bar";

function AppContent() {
  const {
    session,
    isLoading,
    biometricLoading,
    biometricEnabled,
    isAppLocked,
  } = useAuth();

  const showBiometricLock =
    !isLoading &&
    !biometricLoading &&
    session &&
    biometricEnabled &&
    isAppLocked;

  const showLoading = isLoading || biometricLoading;

  return (
    <View style={styles.container}>
      <StatusBar
        style="dark"
        backgroundColor={COLORS.background}
        translucent={false}
      />
      <Stack screenOptions={{ headerShown: false }} />

      {showLoading ? (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : showBiometricLock ? (
        <View style={styles.overlay}>
          <BiometricLockScreen />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <StripeProvider
      publishableKey={process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY}
      urlScheme="credihub"
    >
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </StripeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.background,
    zIndex: 1000,
    elevation: 1000,
  },
});
