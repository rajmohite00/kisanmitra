import type { Metadata, Viewport } from "next";
import {
  Inter,
  Lora,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
} from "next/font/google";
import { BRAND } from "@frontend/lib/config/brand";
import { LOCALE_META } from "@frontend/i18n/config";
import { getServerI18n } from "@frontend/i18n/server";
import { I18nProvider } from "@frontend/i18n/provider";
import { VoiceProvider } from "@frontend/features/voice/voice-context";
import { SiteHeader } from "@frontend/components/layout/site-header";
import { MobileNav } from "@frontend/components/layout/mobile-nav";
import { SiteFooter } from "@frontend/components/layout/site-footer";
import { NetworkBanner } from "@frontend/components/layout/network-banner";
import { createSupabaseServerClient } from "@backend/supabase/server";
import { getPendingOffersCount } from "@backend/features/marketplace/repository";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-deva",
  display: "swap",
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["500", "600", "700"],
  variable: "--font-noto-serif-deva",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: BRAND.description,
  applicationName: BRAND.name,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#14532D",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dict } = await getServerI18n();
  const client = await createSupabaseServerClient();
  const signedIn = Boolean(client && (await client.auth.getUser()).data.user);
  const pendingOffersCount = signedIn ? await getPendingOffersCount() : 0;

  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      className={`${inter.variable} ${lora.variable} ${notoSansDevanagari.variable} ${notoSerifDevanagari.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased">
        <I18nProvider initialLocale={locale}>
          <VoiceProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
              {dict.common.skipToMain}
            </a>
            <NetworkBanner />
            <SiteHeader isSignedIn={signedIn} pendingOffersCount={pendingOffersCount} />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
            <MobileNav />
          </VoiceProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
