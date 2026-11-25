import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import Stripe from "stripe";

const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");

if (!stripeSecretKey) {
  throw new Error("Missing STRIPE_SECRET_KEY");
}

const stripe = new Stripe(stripeSecretKey);

const reusableStatuses = [
  "requires_payment_method",
  "requires_confirmation",
  "requires_action",
];

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    try {
      if (req.method !== "POST") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      const userId = ctx.userClaims?.id;

      if (!userId) {
        return Response.json(
          { error: "Необходим е вход в профила." },
          { status: 401 },
        );
      }

      const { installmentId } = await req.json();

      if (typeof installmentId !== "string") {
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

      if (Number(installment.paid_amount || 0) !== 0) {
        return Response.json(
          { error: "Вноската има невалидна частично платена сума." },
          { status: 400 },
        );
      }

      const installmentAmountCents = Math.round(
        Number(installment.total_amount) * 100,
      );

      if (
        !Number.isSafeInteger(installmentAmountCents) ||
        installmentAmountCents < 50
      ) {
        return Response.json(
          { error: "Невалидна стойност на вноската." },
          { status: 400 },
        );
      }

      const { data: existingTransaction, error: existingError } =
        await ctx.supabaseAdmin
          .from("transactions")
          .select("id, amount, reference_number, installment_id, status")
          .eq("installment_id", installmentId)
          .eq("status", "pending")
          .maybeSingle();

      if (existingError) throw existingError;

      if (existingTransaction) {
        if (
          !existingTransaction.reference_number ||
          Math.round(Number(existingTransaction.amount) * 100) !==
            installmentAmountCents
        ) {
          return Response.json(
            { error: "Съществува неприключено плащане с различна сума." },
            { status: 409 },
          );
        }

        const existingIntent = await stripe.paymentIntents.retrieve(
          existingTransaction.reference_number,
        );

        if (
          existingIntent.metadata.installment_id !== installmentId ||
          existingIntent.metadata.user_id !== userId ||
          existingIntent.currency !== "eur" ||
          existingIntent.amount !== installmentAmountCents
        ) {
          throw new Error("Existing PaymentIntent validation failed");
        }

        if (existingIntent.status === "canceled") {
          const { error: updateError } = await ctx.supabaseAdmin
            .from("transactions")
            .update({ status: "failed" })
            .eq("id", existingTransaction.id)
            .eq("status", "pending");

          if (updateError) throw updateError;
        } else if (
          existingIntent.status === "succeeded" ||
          existingIntent.status === "processing"
        ) {
          return Response.json(
            { error: "Плащането вече се обработва или е завършено." },
            { status: 409 },
          );
        } else if (reusableStatuses.includes(existingIntent.status)) {
          if (!existingIntent.client_secret) {
            throw new Error("Existing PaymentIntent has no client secret");
          }

          console.log("[CREATE PAYMENT INTENT] Reusing existing", {
            paymentIntentId: existingIntent.id,
            transactionId: existingTransaction.id,
          });

          return Response.json({
            clientSecret: existingIntent.client_secret,
            paymentIntentId: existingIntent.id,
            transactionId: existingTransaction.id,
          });
        } else {
          return Response.json(
            { error: "Плащането не може да бъде продължено." },
            { status: 409 },
          );
        }
      }

      const newIntent = await stripe.paymentIntents.create({
        amount: installmentAmountCents,
        currency: "eur",
        automatic_payment_methods: { enabled: true },
        metadata: {
          installment_id: installmentId,
          user_id: userId,
        },
      });

      if (!newIntent.client_secret) {
        await stripe.paymentIntents.cancel(newIntent.id);
        throw new Error("PaymentIntent has no client secret");
      }

      const { data: transactionId, error: reserveError } =
        await ctx.supabase.rpc("reserve_installment_payment", {
          p_installment_id: installmentId,
          p_amount_cents: installmentAmountCents,
          p_payment_intent_id: newIntent.id,
        });

      if (reserveError) {
        try {
          await stripe.paymentIntents.cancel(newIntent.id);
        } catch (cancelError) {
          console.error(
            "[CREATE PAYMENT INTENT] Candidate cancellation failed",
            cancelError,
          );
        }

        throw reserveError;
      }

      const { data: transaction, error: transactionError } =
        await ctx.supabaseAdmin
          .from("transactions")
          .select("id, amount, reference_number, installment_id, status")
          .eq("id", transactionId)
          .maybeSingle();

      if (transactionError) throw transactionError;

      if (
        !transaction ||
        transaction.installment_id !== installmentId ||
        transaction.status !== "pending" ||
        !transaction.reference_number ||
        Math.round(Number(transaction.amount) * 100) !== installmentAmountCents
      ) {
        throw new Error("Invalid reserved transaction");
      }

      const isNewIntent = transaction.reference_number === newIntent.id;

      if (!isNewIntent) {
        try {
          await stripe.paymentIntents.cancel(newIntent.id);
        } catch (cancelError) {
          console.error(
            "[CREATE PAYMENT INTENT] Candidate cancellation failed",
            cancelError,
          );
        }
      }

      const paymentIntent = isNewIntent
        ? newIntent
        : await stripe.paymentIntents.retrieve(transaction.reference_number);

      if (
        paymentIntent.metadata.installment_id !== installmentId ||
        paymentIntent.metadata.user_id !== userId ||
        paymentIntent.currency !== "eur" ||
        paymentIntent.amount !== installmentAmountCents
      ) {
        throw new Error("PaymentIntent validation failed");
      }

      if (!reusableStatuses.includes(paymentIntent.status)) {
        return Response.json(
          { error: "Плащането не може да бъде продължено." },
          { status: 409 },
        );
      }

      if (!paymentIntent.client_secret) {
        throw new Error("PaymentIntent has no client secret");
      }

      console.log("[CREATE PAYMENT INTENT] Ready", {
        paymentIntentId: paymentIntent.id,
        transactionId: transaction.id,
        reused: !isNewIntent,
      });

      return Response.json({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        transactionId: transaction.id,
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
