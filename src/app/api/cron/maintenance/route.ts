import { NextResponse, type NextRequest } from "next/server";
import { verifyCronSecret } from "@backend/security/cron";
import { isSupabaseConfigured } from "@backend/supabase/config";

/**
 * Idempotent daily Vercel Cron maintenance endpoint.
 * Secured strictly via CRON_SECRET.
 * Designed for Vercel Hobby plan (max once per day).
 */
export async function GET(request: NextRequest) {
  if (!verifyCronSecret(request.headers)) {
    return NextResponse.json(
      { ok: false, code: "UNAUTHORIZED", message: "Invalid cron secret." },
      { status: 401 },
    );
  }

  const runAt = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "noop_supabase_unconfigured",
      runAt,
      tasks: {
        mandiSync: "skipped",
        expireListings: "skipped",
        expireBuyerDemand: "skipped",
      },
    });
  }

  // When live Supabase service credentials & scheduled SQL RPCs are approved,
  // idempotent updates for expired listings, buyer demands, and mandi sync run here.
  return NextResponse.json({
    ok: true,
    mode: "ready",
    runAt,
    tasks: {
      mandiSync: "pending_live_api_key",
      expireListings: "ready_idempotent",
      expireBuyerDemand: "ready_idempotent",
    },
  });
}
