import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") || "";
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") || "Zaposli.ba <info@zaposli.ba>";
const SITE_URL = Deno.env.get("SITE_URL") || "https://zaposli.ba";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: corsHeaders });
  }

  // Auth check - service role ILI webhook secret
  const authHeader = req.headers.get("Authorization") || "";
  const webhookHeader = req.headers.get("X-Webhook-Secret") || "";
  const webhookSecret = Deno.env.get("WEBHOOK_SECRET") || "";
  const serviceRoleKey = Deno.env.get("SB_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const validWebhook = webhookSecret && webhookHeader === webhookSecret;
  const validServiceRole = serviceRoleKey && authHeader.includes(serviceRoleKey);
  if (!validWebhook && !validServiceRole) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SB_URL") || Deno.env.get("SUPABASE_URL") || "";
  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: "Missing env" }), { status: 500, headers: corsHeaders });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Sve firme koje NISU verificirane i NEMaju registration_number
  const { data: firms, error } = await supabase
    .from("firms")
    .select("id, name, email, owner_id, verified, registration_number, verification_status")
    .eq("verified", false)
    .or("registration_number.is.null,registration_number.eq.")
    .neq("slug", "test-%");

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });
  }

  const results: { email: string; status: string }[] = [];
  let sent = 0;

  for (const firm of firms || []) {
    if (!firm.email) continue;

    // In-app notifikacija
    if (firm.owner_id) {
      await supabase.from("notifications").insert({
        user_id: firm.owner_id,
        type: "system",
        title: "Verifikacija profila obavezna",
        message: "Donesite ID broj svog obrta ili firme na provjeru. Bez verifikacije ne možete slati ponude ni objavljivati oglase.",
        read: false,
      });
    }

    // Email
    if (RESEND_API_KEY) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: FROM_EMAIL,
            to: firm.email,
            subject: "Verifikacija profila obavezna - Zaposli.ba",
            html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #1f1f1f;">
              <div style="margin-bottom: 24px;"><strong style="font-size: 20px; color: #f97316;">Zaposli.ba</strong></div>
              <h1 style="font-size: 24px; font-weight: 700; margin: 0 0 16px;">Verifikacija profila je obavezna</h1>
              <p style="font-size: 16px; line-height: 1.6; margin: 0 0 16px;">
                Poštovani/a ${firm.name || "firme"},
              </p>
              <p style="font-size: 16px; line-height: 1.6; margin: 0 0 16px;">
                Kako bismo osigurali povjerenje na platformi, svaka firma i majstor mora dostaviti
                <strong>ID broj obrta ili firme</strong> na provjeru. Provjeravamo da li firma stvarno postoji
                u sudskom registru BiH.
              </p>
              <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 12px; padding: 16px; margin: 24px 0;">
                <p style="margin: 0 0 8px; font-weight: 700; color: #92400e;">⚠️ Važno:</p>
                <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.5;">
                  Do verifikacije ne možete slati ponude, objavljivati oglase ni komunicirati sa klijentima.
                  Profil vam ostaje vidljiv, ali je zaključan za reagovanje.
                </p>
              </div>
              <p style="font-size: 16px; line-height: 1.6; margin: 0 0 24px;">
                <strong>Kako verifikovati:</strong><br>
                1. Prijavite se na Zaposli.ba<br>
                2. Idite na <strong>Dashboard → Profil firme</strong><br>
                3. Unesite ID broj obrta ili firme<br>
                4. Kliknite "Zatraži verifikaciju"
              </p>
              <a href="${SITE_URL}/dashboard/firma/profil/"
                style="display: inline-block; background: #f97316; color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: 600; font-size: 16px;">
                Verifikujte profil sada
              </a>
              <p style="font-size: 13px; color: #999; margin-top: 24px;">
                Hvala na razumijevanju.<br>Zaposli.ba tim
              </p>
            </div>
            `,
          }),
        });
        if (res.ok) {
          sent++;
          results.push({ email: firm.email, status: "sent" });
        } else {
          results.push({ email: firm.email, status: "error" });
        }
      } catch {
        results.push({ email: firm.email, status: "error" });
      }
    }
  }

  return new Response(
    JSON.stringify({ message: "Done", total: firms?.length || 0, sent, results }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
