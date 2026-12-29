import { isSupabaseConfigured } from "@backend/supabase/config";
import { ForgotPasswordForm } from "@frontend/features/auth/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <ForgotPasswordForm configured={isSupabaseConfigured()} />
    </div>
  );
}
