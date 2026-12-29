"use client";

import Link from "next/link";
import { ArrowLeft, Leaf } from "lucide-react";
import { buttonClasses } from "@frontend/components/ui/button";
import { useI18n } from "@frontend/i18n/provider";

export default function NotFound() {
  const { dict } = useI18n();

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"
        aria-hidden="true"
      >
        <Leaf className="h-7 w-7" />
      </div>
      <h1 className="mt-6 text-2xl font-bold text-foreground sm:text-3xl">
        {dict.common.notFoundTitle}
      </h1>
      <p className="mt-3 text-base text-muted">
        {dict.common.notFoundDescription}
      </p>
      <Link href="/" className={buttonClasses({ variant: "primary", className: "mt-6" })}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {dict.common.backToHome}
      </Link>
    </div>
  );
}
