import { useLocalSearchParams } from "expo-router";
import PaymentScreen from "../../../features/loans/screens/PaymentScreen";

export default function PaymentPage() {
  const { installmentId, amount } = useLocalSearchParams();

  return (
    <PaymentScreen installmentId={installmentId} amount={Number(amount)} />
  );
}
