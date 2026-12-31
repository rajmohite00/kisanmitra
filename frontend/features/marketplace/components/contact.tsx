"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Phone, MessageCircle } from "lucide-react";
import { mobileNumber } from "@backend/domain/contact";
import {
  changeContact,
  revealContact,
} from "@backend/features/marketplace/actions";
import { useI18n } from "@frontend/i18n/provider";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Input } from "@frontend/components/ui/input";

export function FarmerContact({
  id,
  summary,
}: {
  id: string;
  summary: string;
}) {
  const { dict } = useI18n();
  const t = dict.contact;
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Awaited<
    ReturnType<typeof revealContact>
  > | null>(null);
  if (result === "login")
    return (
      <Link
        className="font-semibold text-primary underline"
        href={`/login?listing=${id}`}
      >
        {t.login}
      </Link>
    );
  if (result && typeof result === "object") {
    const message = encodeURIComponent(
      `${t.hello} ${summary} ${window.location.origin}/market/${id}`,
    );
    return (
      <div className="space-y-3 border-t border-border pt-3">
        <p className="break-words font-semibold">
          {result.name} · <bdi>+91 {result.phone}</bdi>
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            className={buttonClasses({ variant: "primary" })}
            href={`tel:+91${result.phone}`}
          >
            <Phone size={17} />
            {t.call}
          </a>
          <a
            className={buttonClasses({ variant: "secondary" })}
            href={`https://wa.me/91${result.phone}?text=${message}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} />
            WhatsApp
          </a>
        </div>
        <p className="text-xs text-muted">{dict.market.privacyNote}</p>
      </div>
    );
  }
  return (
    <div aria-live="polite">
      <Button
        disabled={pending}
        onClick={() =>
          start(async () => {
            try {
              setResult(await revealContact(id));
            } catch {
              setResult("failed");
            }
          })
        }
      >
        <Phone size={17} />
        {pending ? dict.common.loading : t.reveal}
      </Button>
      {result && <p className="mt-2 text-sm">{t[result]}</p>}
    </div>
  );
}

export function ManageContact({ id, shared }: { id: string; shared: boolean }) {
  const { dict } = useI18n();
  const t = dict.contact;
  const [pending, start] = useTransition();
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [notice, setNotice] = useState("");
  function save(remove: boolean) {
    if (!remove && !mobileNumber(phone)) return setNotice(t.invalid);
    if (!remove && !consent) return setNotice(t.required);
    start(async () => {
      try {
        if (await changeContact(id, remove ? null : phone, consent)) {
          setPhone("");
          setConsent(false);
          setNotice(t.saved);
          return;
        }
      } catch {
        /* Keep input for retry. */
      }
      setNotice(t.failed);
    });
  }
  return (
    <details className="rounded-xl border border-border p-3">
      <summary className="cursor-pointer font-semibold text-primary">
        {t.manage}
      </summary>
      <div className="mt-3 space-y-3">
        <Input
          type="tel"
          id={`phone-${id}`}
          label={t.phone}
          value={phone}
          maxLength={24}
          onChange={(e) => setPhone(e.target.value)}
        />
        <label className="flex items-start gap-2 text-sm">
          <input
            className="mt-1"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          {dict.sell.consentLabel}
        </label>
        <div className="flex flex-wrap gap-2">
          <Button disabled={pending} onClick={() => save(false)}>
            {t.save}
          </Button>
          {shared && (
            <Button
              disabled={pending}
              variant="secondary"
              onClick={() => save(true)}
            >
              {t.remove}
            </Button>
          )}
        </div>
        <p role="status">{notice}</p>
      </div>
    </details>
  );
}
