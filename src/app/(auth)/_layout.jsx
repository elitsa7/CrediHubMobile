import { Stack, Redirect } from "expo-router";
import { useAuth } from "../../features/auth/context/AuthContext";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { useResponsive } from "../../utils/responsive";
import { COLORS } from "../../constants/theme";

export default function AuthLayout() {
  const { session, isLoading } = useAuth();
  const { moderateScale } = useResponsive();
  const styles = createStyles({ moderateScale });

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10285C" />
      </View>
    );
  }

  if (session) {
    return <Redirect href="/home" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
const createStyles = ({ moderateScale }) =>
  StyleSheet.create({
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: COLORS.background,
      padding: moderateScale(20),
    },
  });
