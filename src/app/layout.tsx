import type { Metadata, Viewport } from "next";
import { Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import { BRAND } from "@frontend/lib/config/brand";
import { LOCALE_META } from "@frontend/i18n/config";
import { getServerI18n } from "@frontend/i18n/server";
import { I18nProvider } from "@frontend/i18n/provider";
import { VoiceProvider } from "@frontend/features/voice/voice-context";
import { SiteHeader } from "@frontend/components/layout/site-header";
import { MobileNav } from "@frontend/components/layout/mobile-nav";
import { SiteFooter } from "@frontend/components/layout/site-footer";
import { NetworkBanner } from "@frontend/components/layout/network-banner";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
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
  themeColor: BRAND.colors.primary,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dict } = await getServerI18n();

  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      className={`${plusJakartaSans.variable} ${notoDevanagari.variable}`}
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
            <SiteHeader />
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
