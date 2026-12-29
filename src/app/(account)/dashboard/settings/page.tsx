import { getAuthSessionSummary } from "@backend/features/auth/repository";
import { SecuritySettingsPanel } from "@frontend/features/auth/components/security-settings-panel";

export default async function DashboardSettingsPage() {
  const session = await getAuthSessionSummary();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <SecuritySettingsPanel
        configured={session.configured}
        authenticated={Boolean(session.userId)}
      />
    </div>
  );
}
