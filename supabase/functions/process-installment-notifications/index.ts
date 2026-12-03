import { createClient } from "@supabase/supabase-js";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const cronSecret = Deno.env.get("CRON_SECRET")!;

const supabase = createClient(supabaseUrl, serviceRoleKey);

function getSofiaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Sofia",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function getSofiaHour() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Sofia",
    hour: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

function getDaysDifference(dateA: string, dateB: string) {
  const a = new Date(`${dateA}T00:00:00Z`).getTime();
  const b = new Date(`${dateB}T00:00:00Z`).getTime();

  return Math.round((a - b) / 86400000);
}

function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat("bg-BG", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  if (!cronSecret || req.headers.get("x-cron-secret") !== cronSecret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const forceRun = req.headers.get("x-force-run") === "true";

  if (getSofiaHour() !== "09" && !forceRun) {
    return Response.json({
      success: true,
      skipped: true,
      reason: "Not 09:00 Europe/Sofia",
    });
  }

  try {
    const today = getSofiaDate();

    const { data: installments, error: installmentsError } = await supabase
      .from("installments")
      .select(
        "id, loan_id, installment_number, due_date, total_amount, paid_amount, status",
      )
      .eq("status", "pending");

    if (installmentsError) {
      throw installmentsError;
    }

    if (!installments?.length) {
      return Response.json({
        success: true,
        message: "No pending installments",
        created: 0,
      });
    }

    const loanIds = [...new Set(installments.map((item) => item.loan_id))];

    const { data: loans, error: loansError } = await supabase
      .from("loans")
      .select("id, user_id")
      .in("id", loanIds);

    if (loansError) {
      throw loansError;
    }

    const loansById = new Map((loans ?? []).map((loan) => [loan.id, loan]));

    let created = 0;
    let duplicates = 0;

    for (const installment of installments) {
      const loan = loansById.get(installment.loan_id);

      if (!loan) {
        continue;
      }

      const daysUntil = getDaysDifference(installment.due_date, today);

      let type: string | null = null;
      let title = "";
      let body = "";
      let eventKey = "";

      const installmentLabel = `Вноска №${installment.installment_number}`;
      const dueDateLabel = formatDate(installment.due_date);
      const remainingAmount = Math.max(
        0,
        Number(installment.total_amount) - Number(installment.paid_amount),
      );
      const amountLabel = formatAmount(remainingAmount);

      if (daysUntil === 3) {
        type = "installment_reminder";
        title = "Напомняне за плащане";
        body = `${installmentLabel}: ${amountLabel}. Падеж: ${dueDateLabel}.`;
        eventKey = `installment-reminder-${installment.id}`;
      } else if (daysUntil === 0) {
        type = "installment_due";
        title = "Падеж на вноска";
        body = `Дължима сума днес: ${amountLabel}.`;
        eventKey = `installment-due-${installment.id}`;
      } else if (daysUntil <= -1 && (Math.abs(daysUntil) - 1) % 3 === 0) {
        type = "installment_overdue";
        title = "Просрочено задължение";
        body = `Просрочена сума: ${amountLabel}.`;
        eventKey = `installment-overdue-${installment.id}-${today}`;
      }
      if (!type) {
        continue;
      }

      const { error: insertError } = await supabase
        .from("notifications")
        .insert({
          user_id: loan.user_id,
          title,
          body,
          type,
          data: {
            loanId: installment.loan_id,
            installmentId: installment.id,
          },
          event_key: eventKey,
        });

      if (insertError) {
        if (insertError.code === "23505") {
          duplicates++;
          continue;
        }

        throw insertError;
      }

      created++;

      try {
        const pushResponse = await fetch(
          `${supabaseUrl}/functions/v1/send-push-notification`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-cron-secret": cronSecret,
            },
            body: JSON.stringify({
              user_id: loan.user_id,
              title,
              body,
              data: {
                screen: "loan-details",
                loanId: installment.loan_id,
                installmentId: installment.id,
              },
            }),
          },
        );

        if (!pushResponse.ok) {
          const responseText = await pushResponse.text();
          console.error("[PUSH] Sending failed:", responseText);
        }
      } catch (pushError) {
        console.error("[PUSH] Request failed:", pushError);
      }
    }

    return Response.json({
      success: true,
      date: today,
      processed: installments.length,
      created,
      duplicates,
    });
  } catch (error) {
    console.error("[INSTALLMENT NOTIFICATIONS]", error);

    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
});
