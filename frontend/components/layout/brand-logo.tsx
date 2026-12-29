import Link from "next/link";
import { Leaf } from "lucide-react";
import { BRAND } from "@frontend/lib/config/brand";
import { cn } from "@frontend/lib/utils/cn";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex min-h-[44px] items-center gap-2.5 rounded-xl pr-2 focus-visible:outline-primary",
        className,
      )}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-xs"
        aria-hidden="true"
      >
        <Leaf className="h-5 w-5" />
      </span>
      <span className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
        {BRAND.name}
      </span>
    </Link>
  );
}
