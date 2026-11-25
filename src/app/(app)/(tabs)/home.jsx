import { StyleSheet, ScrollView, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "../../../utils/responsive";
import AppHeader from "../../../components/common/AppHeader";
import WelcomeCard from "../../../features/home/components/WelcomeCard";
import FinancialCard from "../../../features/home/components/FinanceSummary";
import NextPaymentCard from "../../../features/home/components/NextPaymentCard";
import { useLoans } from "../../../features/loans/hooks/useLoans";

export default function HomeScreen() {
  const { loans, isLoading, error, refreshing, refreshLoans } = useLoans();
  const { horizontalPadding, contentMaxWidth, moderateScale } = useResponsive();
  const styles = createStyles({
    horizontalPadding,
    contentMaxWidth,
    moderateScale,
  });
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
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
  );
}

const createStyles = ({ horizontalPadding, contentMaxWidth, moderateScale }) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#bac8e0",
      paddingHorizontal: horizontalPadding,
      paddingTop: moderateScale(20),
      width: "100%",
      maxWidth: contentMaxWidth,
      alignSelf: "center",
    },
  });
