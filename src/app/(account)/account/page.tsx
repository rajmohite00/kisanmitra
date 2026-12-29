import { getAuthSessionSummary } from "@backend/features/auth/repository";
import { AccountPanel } from "@frontend/features/auth/components/account-panel";

export default async function AccountPage() {
  const session = await getAuthSessionSummary();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <AccountPanel session={session} />
    </div>
  );
}
