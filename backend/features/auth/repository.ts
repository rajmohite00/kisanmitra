import { isSupabaseConfigured } from "@backend/supabase/config";
import { createSupabaseServerClient } from "@backend/supabase/server";
import { normalizeLocale } from "@frontend/i18n/config";
import type { AuthSessionSummary, UserProfile } from "@backend/domain/types";

interface ProfileRow {
  id: string;
  display_name: string;
  preferred_locale: string;
  is_farmer: boolean;
  is_buyer: boolean;
  state: string | null;
  district: string | null;
  created_at: string;
  updated_at: string;
}

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    preferredLocale: normalizeLocale(row.preferred_locale),
    isFarmer: row.is_farmer,
    isBuyer: row.is_buyer,
    state: row.state,
    district: row.district,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAuthSessionSummary(): Promise<AuthSessionSummary> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      userId: null,
      email: null,
      emailConfirmed: false,
      profile: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      configured: false,
      userId: null,
      email: null,
      emailConfirmed: false,
      profile: null,
    };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      configured: true,
      userId: null,
      email: null,
      emailConfirmed: false,
      profile: null,
    };
  }

  const { data: profileRow } = await supabase
    .from("profiles")
    .select(
      "id, display_name, preferred_locale, is_farmer, is_buyer, state, district, created_at, updated_at",
    )
    .eq("id", user.id)
    .maybeSingle<ProfileRow>();

  return {
    configured: true,
    userId: user.id,
    email: user.email ?? null,
    emailConfirmed: Boolean(user.email_confirmed_at),
    profile: profileRow ? mapProfileRow(profileRow) : null,
  };
}
