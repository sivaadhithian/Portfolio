import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ContactFields } from "./validate";
import { supabaseConfigured } from "./rate-limit";
import { sendNotification } from "./notify";

export type DeliveryResult = { ok: true } | { ok: false; reason: "not_configured" | "failed" };

/**
 * Where a message goes:
 *  1. Supabase table `contact_messages` when NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set.
 *     After it is saved, a copy is emailed to you via Resend (see notify.ts); if that fails, the form still succeeds.
 *  2. Development only: CONTACT_DELIVERY=console prints it in the terminal so you can try the form.
 *  3. Otherwise "not_configured": the visitor is told honestly, never a fake "sent".
 */
export async function deliver(msg: ContactFields, ipHash: string): Promise<DeliveryResult> {
  if (supabaseConfigured()) {
    try {
      const { error } = await createAdminClient()
        .from("contact_messages")
        .insert({ name: msg.name, email: msg.email, subject: msg.subject, message: msg.message, ip_hash: ipHash });
      if (error) {
        console.error("[contact] insert failed:", error.code ?? "unknown error"); // never log the message itself
        return { ok: false, reason: "failed" };
      }
      // The message is saved. The email is a bonus: it can never make the form fail.
      await sendNotification(msg);
      return { ok: true };
    } catch {
      console.error("[contact] insert threw");
      return { ok: false, reason: "failed" };
    }
  }
  if (process.env.NODE_ENV !== "production" && process.env.CONTACT_DELIVERY === "console") {
    console.log("\n[contact] (dev) new message\n", JSON.stringify({ ...msg, ipHash }, null, 2), "\n");
    return { ok: true };
  }
  return { ok: false, reason: "not_configured" };
}
