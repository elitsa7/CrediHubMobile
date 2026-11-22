import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import Stripe from "stripe";

const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");

if (!stripeSecretKey) {
  throw new Error("Missing STRIPE_SECRET_KEY");
}

const stripe = new Stripe(stripeSecretKey);

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    let paymentIntent: Stripe.PaymentIntent | null = null;

    try {
      const userId = ctx.userClaims?.id;

      if (!userId) {
        return Response.json(
          { error: "Необходим е вход в профила." },
          { status: 401 },
        );
      }

      const { installmentId, amountCents } = await req.json();

      if (
        typeof installmentId !== "string" ||
        typeof amountCents !== "number" ||
        !Number.isSafeInteger(amountCents) ||
        amountCents < 50
      ) {
        return Response.json(
          { error: "Невалидни данни за плащане." },
          { status: 400 },
        );
      }

      const { data: installment, error: installmentError } = await ctx.supabase
        .from("installments")
        .select("id, total_amount, paid_amount, status")
        .eq("id", installmentId)
        .maybeSingle();

      if (installmentError) throw installmentError;

      if (!installment) {
        return Response.json(
          { error: "Вноската не е намерена." },
          { status: 404 },
        );
      }

      if (installment.status === "paid") {
        return Response.json(
          { error: "Тази вноска вече е изплатена." },
          { status: 400 },
        );
      }

      const remainingCents = Math.round(
        (Number(installment.total_amount) - Number(installment.paid_amount)) *
          100,
      );

      if (amountCents > remainingCents) {
        return Response.json(
          { error: "Сумата надвишава оставащото задължение." },
          { status: 400 },
        );
      }

      paymentIntent = await stripe.paymentIntents.create({
        amount: amountCents,
        currency: "eur",
        automatic_payment_methods: { enabled: true },
        metadata: {
          installment_id: installmentId,
          user_id: userId,
        },
      });

      const { data: transactionId, error: reserveError } =
        await ctx.supabase.rpc("reserve_installment_payment", {
          p_installment_id: installmentId,
          p_amount_cents: amountCents,
          p_payment_intent_id: paymentIntent.id,
        });

      if (reserveError) {
        await stripe.paymentIntents.cancel(paymentIntent.id);
        paymentIntent = null;
        throw reserveError;
      }

      return Response.json({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        transactionId,
      });
    } catch (error) {
      console.error("[CREATE PAYMENT INTENT]", error);

      return Response.json(
        { error: "Неуспешно създаване на платежна заявка." },
        { status: 500 },
      );
    }
  }),
};
