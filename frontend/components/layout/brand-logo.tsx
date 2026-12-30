import Link from "next/link";
import { BRAND } from "@frontend/lib/config/brand";
import { cn } from "@frontend/lib/utils/cn";

export function BrandLeafIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("h-6 w-7 shrink-0", className)}
    >
      <path d="M13.5 21C13.5 13 9.5 6.8 2 4.5C2.5 12.2 6.8 18.2 13.5 21Z" />
      <path d="M14.5 21C14.5 12.5 18.5 6.2 26 3.5C25.5 11.8 21.2 18 14.5 21Z" />
    </svg>
  );
}

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex min-h-[44px] items-center gap-1 rounded-xl pr-1 focus-visible:outline-primary",
        className,
      )}
    >
      <BrandLeafIcon className="h-6 w-7 text-primary" />
      <span className="font-serif text-xl max-[359px]:text-base font-bold tracking-tight text-heading sm:text-[23px]">
        {BRAND.name}
      </span>
    </Link>
  );
}
