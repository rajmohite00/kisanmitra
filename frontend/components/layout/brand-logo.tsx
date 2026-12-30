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
      <svg viewBox="0 0 48 44" className="size-10 max-[350px]:size-8" aria-hidden>
       <circle cx="24" cy="16" r="12" fill="#ffb32b"/>
       <path d="M2 16Q23 17 38 34L30 40Q19 23 2 21M4 25Q16 27 25 42Q7 42 4 25" fill="#16764f"/>
       <path d="M24 23Q33 15 46 16L45 22Q36 22 31 28M34 30Q41 25 45 26Q44 31 40 34" fill="#08523b"/>
      </svg>
      <span className="text-xl max-[359px]:text-base font-bold tracking-[-0.045em] text-heading sm:text-[23px]">
        {BRAND.name}
      </span>
    </Link>
  );
}
