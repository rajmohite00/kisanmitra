"use client";

import { Share2 } from "lucide-react";
import { buttonClasses } from "@frontend/components/ui/button";
import { useI18n } from "@frontend/i18n/provider";

const LABELS = {
  en: "Share on WhatsApp",
  hi: "WhatsApp पर शेयर करें",
  mr: "WhatsApp वर शेअर करा",
} as const;

export function ShareWhatsAppButton({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  const { locale } = useI18n();
  const href = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClasses({
        variant: "secondary",
        size: "md",
        className,
      })}
    >
      <Share2 className="h-4 w-4 text-primary" aria-hidden="true" />
      <span>{LABELS[locale]}</span>
    </a>
  );
}
