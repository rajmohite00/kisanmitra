import { isSupabaseConfigured } from "@backend/supabase/config";
import { listingId } from "@backend/domain/contact";
import { LoginForm } from "@frontend/features/auth/components/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; listing?: string }>;
}) {
  const { listing } = await searchParams;
  const fromSell = (await searchParams).from === "sell";
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <LoginForm listing={listingId(listing) ? listing : undefined} fromSell={fromSell} configured={isSupabaseConfigured()} />
    </div>
  );
}
