import {
  StyleSheet,
  ScrollView,
  RefreshControl,
  Image,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "../../../utils/responsive";
import AppHeader from "../../../features/home/components/AppHeader";
import WelcomeCard from "../../../features/home/components/WelcomeCard";
import FinancialCard from "../../../features/home/components/FinanceSummary";
import NextPaymentCard from "../../../features/home/components/NextPaymentCard";
import { useLoans } from "../../../features/loans/hooks/useLoans";

export default function HomeScreen() {
  const { loans, isLoading, error, refreshing, refreshLoans } = useLoans();
  const { horizontalPadding } = useResponsive();
  const styles = createStyles({
    horizontalPadding,
  });
  return (
    <View style={styles.container}>
      <Image
        source={require("../../../../assets/images/home-background.png")}
        style={styles.backgroundImage}
        resizeMode="cover"
        pointerEvents="none"
      />
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshLoans}
              colors={["#233D8B"]}
              tintColor="#233D8B"
            />
          }
        >
          <AppHeader />
          <WelcomeCard />
          <FinancialCard loans={loans} isLoading={isLoading} error={error} />
          <NextPaymentCard loans={loans} isLoading={isLoading} error={error} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
const createStyles = ({ horizontalPadding }) =>
  StyleSheet.create({
    container: {
      flex: 1,
      position: "relative",
      backgroundColor: "#FFFFFF",
    },
    backgroundImage: {
      ...StyleSheet.absoluteFillObject,
      position: "absolute",
      width: "100%",
      height: "100%",
    },
    screen: {
      flex: 1,
      width: "100%",
      backgroundColor: "transparent",
    },
    scrollView: {
      flex: 1,
      width: "100%",
      backgroundColor: "transparent",
    },
    content: {
      flexGrow: 1,
      width: "100%",
      paddingHorizontal: horizontalPadding,
      paddingBottom: 24,
    },
  });
