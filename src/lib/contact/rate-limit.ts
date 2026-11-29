import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export const RATE = { limit: 5, windowSeconds: 3600 } as const; // 5 messages per hour per visitor

export function supabaseConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
}

// Fallback when Supabase is not set up (development). Per server instance only, so it is NOT
// reliable on serverless hosting; with Supabase configured the shared database counter is used.
const memory = new Map<string, { count: number; resetAt: number }>();

export interface RateOptions {
  limit: number;
  windowSeconds: number;
}

/** true = allowed, false = over the limit. Fails open if the counter itself breaks (never blocks a real person on our error). */
export async function allowRequest(key: string, opts: RateOptions = RATE): Promise<boolean> {
  if (supabaseConfigured()) {
    try {
      const { data, error } = await createAdminClient().rpc("check_rate_limit", {
        p_key: key,
        p_limit: opts.limit,
        p_window_seconds: opts.windowSeconds,
      });
      if (!error && typeof data === "boolean") return data;
    } catch {
      /* fall through to the in-memory counter */
    }
  }
  const now = Date.now();
  if (memory.size > 1000) for (const [k, v] of memory) if (v.resetAt < now) memory.delete(k);
  const entry = memory.get(key);
  if (!entry || entry.resetAt < now) {
    memory.set(key, { count: 1, resetAt: now + opts.windowSeconds * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= opts.limit;
}
