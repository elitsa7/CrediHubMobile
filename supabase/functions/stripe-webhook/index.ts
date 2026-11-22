import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import Stripe from "stripe";

const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

if (!stripeSecretKey || !webhookSecret) {
  throw new Error("Missing Stripe environment variables");
}

const stripe = new Stripe(stripeSecretKey);
const cryptoProvider = Stripe.createSubtleCryptoProvider();

export default {
  fetch: withSupabase({ auth: "none" }, async (req, ctx) => {
    if (req.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return new Response("Missing Stripe signature", { status: 400 });
    }

    const body = await req.text();

    let event: Stripe.Event;

    try {
      event = await stripe.webhooks.constructEventAsync(
        body,
        signature,
        webhookSecret,
        undefined,
        cryptoProvider,
      );
    } catch (error) {
      console.error("Invalid Stripe signature:", error);
      return new Response("Invalid signature", { status: 400 });
    }

    try {
      switch (event.type) {
        case "payment_intent.succeeded": {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;

          if (
            paymentIntent.status !== "succeeded" ||
            paymentIntent.currency !== "eur"
          ) {
            return new Response("Invalid payment", { status: 400 });
          }

          const { data: transaction, error: transactionError } =
            await ctx.supabaseAdmin
              .from("transactions")
              .select("id, installment_id, amount")
              .eq("reference_number", paymentIntent.id)
              .maybeSingle();

          if (transactionError) throw transactionError;
          if (!transaction) throw new Error("Transaction not found");

          const expectedAmountCents = Math.round(
            Number(transaction.amount) * 100,
          );

          if (paymentIntent.amount_received !== expectedAmountCents) {
            throw new Error("Payment amount mismatch");
          }

          const { data: installment, error: installmentError } =
            await ctx.supabaseAdmin
              .from("installments")
              .select("id, loan_id")
              .eq("id", transaction.installment_id)
              .maybeSingle();

          if (installmentError) throw installmentError;
          if (!installment) throw new Error("Installment not found");

          const { data: loan, error: loanError } = await ctx.supabaseAdmin
            .from("loans")
            .select("user_id")
            .eq("id", installment.loan_id)
            .maybeSingle();

          if (loanError) throw loanError;
          if (!loan) throw new Error("Loan not found");

          if (
            paymentIntent.metadata.installment_id !== installment.id ||
            paymentIntent.metadata.user_id !== loan.user_id
          ) {
            throw new Error("Payment metadata mismatch");
          }

          const { error: confirmError } = await ctx.supabaseAdmin.rpc(
            "confirm_installment_payment",
            {
              p_payment_intent_id: paymentIntent.id,
              p_paid_at: new Date(event.created * 1000).toISOString(),
            },
          );

          if (confirmError) throw confirmError;

          console.log("Payment confirmed:", paymentIntent.id);
          break;
        }

        case "payment_intent.canceled": {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;

          const { error } = await ctx.supabaseAdmin
            .from("transactions")
            .update({ status: "failed" })
            .eq("reference_number", paymentIntent.id)
            .eq("status", "pending");

          if (error) throw error;

          console.log("Payment canceled:", paymentIntent.id);
          break;
        }

        case "payment_intent.payment_failed": {
          console.log("Payment attempt failed:", event.id);
          break;
        }

        default:
          console.log("Unhandled Stripe event:", event.type);
      }

      return Response.json({ received: true });
    } catch (error) {
      console.error("Webhook processing error:", error);

      return Response.json(
        { error: "Webhook processing failed" },
        { status: 500 },
      );
    }
  }),
};
