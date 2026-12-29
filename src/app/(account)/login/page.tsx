import { isSupabaseConfigured } from "@backend/supabase/config";
import { LoginForm } from "@frontend/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <LoginForm configured={isSupabaseConfigured()} />
    </div>
  );
}
