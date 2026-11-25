import { supabase } from "../../../lib/supabase";

export const createPaymentIntent = async ({ installmentId }) => {
  const { data, error } = await supabase.functions.invoke(
    "create-payment-intent",
    {
      body: {
        installmentId,
      },
    },
  );

  if (error) {
    throw new Error(error.message || "Неуспешно създаване на плащането.");
  }

  if (!data?.clientSecret) {
    throw new Error(
      data?.error || "Не получихме платежна информация от Stripe.",
    );
  }

  return data;
};
