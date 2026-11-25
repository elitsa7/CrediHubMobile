import { useState } from "react";
import { useStripe } from "@stripe/stripe-react-native";
import { createPaymentIntent } from "../services/paymentService";

export const usePayment = () => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const payInstallment = async ({ installmentId }) => {
    try {
      setIsLoading(true);
      setError(null);

      const paymentData = await createPaymentIntent({
        installmentId,
      });

      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: "CrediHub",
        paymentIntentClientSecret: paymentData.clientSecret,
        returnURL: "credihub://stripe-redirect",
      });

      if (initError) {
        throw new Error(initError.message);
      }

      const { error: paymentError } = await presentPaymentSheet();

      if (paymentError) {
        if (paymentError.code === "Canceled") {
          return { success: false, canceled: true };
        }

        throw new Error(paymentError.message);
      }

      return {
        success: true,
        paymentIntentId: paymentData.paymentIntentId,
      };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    payInstallment,
    isLoading,
    error,
  };
};
