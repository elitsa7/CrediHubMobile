import { createClient } from "@supabase/supabase-js";
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const cronSecret = Deno.env.get("CRON_SECRET")!;

const supabase = createClient(supabaseUrl, serviceRoleKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405, headers: corsHeaders },
    );
  }

  try {
    const internalSecret = req.headers.get("x-cron-secret");
    const isInternalRequest = Boolean(
      cronSecret && internalSecret === cronSecret,
    );

    const authorization = req.headers.get("Authorization");
    let authenticatedUserId: string | null = null;

    if (!isInternalRequest) {
      if (!authorization?.startsWith("Bearer ")) {
        return Response.json(
          { error: "Unauthorized" },
          { status: 401, headers: corsHeaders },
        );
      }

      const token = authorization.replace("Bearer ", "");
      const authClient = createClient(supabaseUrl, anonKey);

      const {
        data: { user },
        error: authError,
      } = await authClient.auth.getUser(token);

      if (authError || !user) {
        return Response.json(
          { error: "Invalid user session" },
          { status: 401, headers: corsHeaders },
        );
      }

      authenticatedUserId = user.id;
    }

    const { user_id, title, body, data } = await req.json();

    if (!user_id || !title || !body) {
      return Response.json(
        { error: "Missing user_id, title or body" },
        { status: 400, headers: corsHeaders },
      );
    }

    if (authenticatedUserId && authenticatedUserId !== user_id) {
      return Response.json(
        { error: "Forbidden" },
        { status: 403, headers: corsHeaders },
      );
    }

    const { data: devices, error: devicesError } = await supabase
      .from("push_tokens")
      .select("id, expo_push_token")
      .eq("user_id", user_id)
      .eq("is_active", true);

    if (devicesError) throw devicesError;

    if (!devices?.length) {
      return Response.json(
        {
          success: true,
          sent: 0,
          message: "No active push devices",
        },
        { headers: corsHeaders },
      );
    }

    const messages = devices.map((device) => ({
      to: device.expo_push_token,
      sound: "default",
      title,
      body,
      data: data ?? {},
      priority: "high",
      channelId: "default",
    }));

    let sent = 0;
    let failed = 0;
    const invalidTokens: string[] = [];

    for (let i = 0; i < messages.length; i += 100) {
      const batch = messages.slice(i, i + 100);

      const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(batch),
      });

      if (!response.ok) {
        const responseText = await response.text();
        throw new Error(
          `Expo Push API error (${response.status}): ${responseText}`,
        );
      }

      const result = await response.json();
      const tickets = result.data ?? [];

      for (let j = 0; j < tickets.length; j++) {
        const ticket = tickets[j];
        const token = batch[j]?.to;

        if (ticket.status === "ok") {
          sent++;
        } else {
          failed++;

          if (ticket.details?.error === "DeviceNotRegistered" && token) {
            invalidTokens.push(token);
          }

          console.error("[PUSH] Delivery error:", ticket);
        }
      }
    }

    if (invalidTokens.length > 0) {
      const { error: updateError } = await supabase
        .from("push_tokens")
        .update({
          is_active: false,
          updated_at: new Date().toISOString(),
        })
        .in("expo_push_token", invalidTokens);

      if (updateError) {
        console.error("[PUSH] Token deactivation failed:", updateError);
      }
    }

    return Response.json(
      {
        success: true,
        sent,
        failed,
        deactivatedTokens: invalidTokens.length,
      },
      { headers: corsHeaders },
    );
  } catch (error) {
    console.error("[PUSH] Notification sending failed:", error);

    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500, headers: corsHeaders },
    );
  }
});
