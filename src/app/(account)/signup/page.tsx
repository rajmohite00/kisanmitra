import { isSupabaseConfigured } from "@backend/supabase/config";
import { SignupForm } from "@frontend/features/auth/components/signup-form";

export default function SignupPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <SignupForm configured={isSupabaseConfigured()} />
    </div>
  );
}
