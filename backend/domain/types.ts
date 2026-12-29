import type { SupportedLocale } from "@frontend/lib/config/brand";

export type ActionSuccess<T> = {
  ok: true;
  data: T;
  message?: string;
};

export type ActionFailure = {
  ok: false;
  code:
    | "VALIDATION_ERROR"
    | "SUPABASE_NOT_CONFIGURED"
    | "UNAUTHENTICATED"
    | "AUTH_ERROR"
    | "DATABASE_ERROR"
    | "UNKNOWN_ERROR";
  message: string;
  fieldErrors?: Record<string, string>;
  retryable?: boolean;
};

export type ActionResult<T> = ActionSuccess<T> | ActionFailure;

export interface UserProfile {
  id: string;
  displayName: string;
  preferredLocale: SupportedLocale;
  isFarmer: boolean;
  isBuyer: boolean;
  state: string | null;
  district: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSessionSummary {
  configured: boolean;
  userId: string | null;
  email: string | null;
  emailConfirmed: boolean;
  profile: UserProfile | null;
}
