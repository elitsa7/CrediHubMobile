import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "stripe";

const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
const stripeWebhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (
  !stripeSecretKey ||
  !stripeWebhookSecret ||
  !supabaseUrl ||
  !supabaseServiceRoleKey
) {
  throw new Error("Missing required environment variables");
}

const stripe = new Stripe(stripeSecretKey);
const cryptoProvider = Stripe.createSubtleCryptoProvider();

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export default {
  async fetch(req: Request): Promise<Response> {
    try {
      if (req.method !== "POST") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      // 1. Проверяваме Stripe подписа.
      const signature = req.headers.get("stripe-signature");

      if (!signature) {
        return Response.json(
          { error: "Missing Stripe signature" },
          { status: 400 },
        );
      }

      const body = await req.text();

      let event: Stripe.Event;

      try {
        event = await stripe.webhooks.constructEventAsync(
          body,
          signature,
          stripeWebhookSecret,
          undefined,
          cryptoProvider,
        );
      } catch (err) {
        console.error("[STRIPE WEBHOOK] Invalid signature:", err);

        return Response.json(
          { error: "Invalid Stripe signature" },
          { status: 400 },
        );
      }

      console.log("[STRIPE WEBHOOK] Received event:", {
        eventId: event.id,
        eventType: event.type,
      });

      // 2. Обработваме успешно плащане.
      if (event.type === "payment_intent.succeeded") {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;

        const installmentId = paymentIntent.metadata.installment_id;
        const userId = paymentIntent.metadata.user_id;

        if (!installmentId || !userId) {
          throw new Error("Missing PaymentIntent metadata");
        }

        if (paymentIntent.currency !== "eur") {
          throw new Error("Invalid payment currency");
        }

        // 3. Намираме транзакцията.
        const { data: transaction, error: transactionError } = await supabase
          .from("transactions")
          .select("id, installment_id, amount, reference_number, status")
          .eq("reference_number", paymentIntent.id)
          .maybeSingle();

        if (transactionError) throw transactionError;

        if (!transaction) {
          throw new Error(
            `Transaction not found for PaymentIntent ${paymentIntent.id}`,
          );
        }

        // Защита от повторно обработване.
        if (transaction.status === "succeeded") {
          console.log("[STRIPE WEBHOOK] Already confirmed:", paymentIntent.id);

          return Response.json({
            received: true,
            alreadyProcessed: true,
          });
        }

        if (transaction.status !== "pending") {
          throw new Error(
            `Transaction has invalid status: ${transaction.status}`,
          );
        }

        if (transaction.installment_id !== installmentId) {
          throw new Error("Installment ID mismatch");
        }

        // 4. Проверяваме вноската.
        const { data: installment, error: installmentError } = await supabase
          .from("installments")
          .select("id, total_amount, paid_amount, status, loan_id")
          .eq("id", installmentId)
          .maybeSingle();

        if (installmentError) throw installmentError;

        if (!installment) {
          throw new Error("Installment not found");
        }

        if (installment.status === "paid") {
          throw new Error("Installment already paid");
        }

        if (Number(installment.paid_amount || 0) !== 0) {
          throw new Error("Installment has an invalid paid amount");
        }

        // 5. Проверяваме собствеността на кредита.
        const { data: loan, error: loanError } = await supabase
          .from("loans")
          .select("id, user_id")
          .eq("id", installment.loan_id)
          .maybeSingle();

        if (loanError) throw loanError;

        if (!loan || loan.user_id !== userId) {
          throw new Error("Loan ownership validation failed");
        }

        // 6. Проверяваме пълната стойност на плащането.
        const expectedAmountCents = Math.round(
          Number(installment.total_amount) * 100,
        );

        const transactionAmountCents = Math.round(
          Number(transaction.amount) * 100,
        );

        if (
          paymentIntent.amount !== expectedAmountCents ||
          transactionAmountCents !== expectedAmountCents
        ) {
          throw new Error("Payment amount validation failed");
        }

        // 7. Потвърждаваме цялата вноска чрез SQL функцията.
        const paidAt = new Date(paymentIntent.created * 1000).toISOString();

        const { data: confirmed, error: confirmError } = await supabase.rpc(
          "confirm_installment_payment",
          {
            p_payment_intent_id: paymentIntent.id,
            p_paid_at: paidAt,
          },
        );

        if (confirmError) throw confirmError;

        console.log("[STRIPE WEBHOOK] Payment confirmed:", {
          paymentIntentId: paymentIntent.id,
          transactionId: transaction.id,
          installmentId,
          amount: paymentIntent.amount,
          confirmed,
        });

        return Response.json({
          received: true,
          confirmed,
        });
      }

      // 8. Неуспешен опит: PaymentIntent остава достъпен за повторен опит.
      if (event.type === "payment_intent.payment_failed") {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;

        console.warn("[STRIPE WEBHOOK] Payment failed:", {
          paymentIntentId: paymentIntent.id,
          error: paymentIntent.last_payment_error?.message,
        });

        // Не маркираме транзакцията като failed.
        // PaymentIntent може да бъде използван повторно.
        return Response.json({
          received: true,
          paymentFailed: true,
        });
      }

      // 9. Отменен PaymentIntent.
      if (event.type === "payment_intent.canceled") {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;

        const { error: updateError } = await supabase
          .from("transactions")
          .update({ status: "failed" })
          .eq("reference_number", paymentIntent.id)
          .eq("status", "pending");

        if (updateError) throw updateError;

        console.log("[STRIPE WEBHOOK] PaymentIntent canceled:", {
          paymentIntentId: paymentIntent.id,
        });

        return Response.json({
          received: true,
          canceled: true,
        });
      }

      // 10. Останалите събития не изискват действие.
      console.log("[STRIPE WEBHOOK] Ignored event:", event.type);

      return Response.json({
        received: true,
        ignored: true,
      });
    } catch (error) {
      console.error("[STRIPE WEBHOOK] Processing failed:", error);

      return Response.json(
        { error: "Webhook processing failed" },
        { status: 500 },
      );
    }
  },
};
