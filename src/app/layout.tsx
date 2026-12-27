import type { Metadata, Viewport } from "next";
import "./globals.css";
import Script from "next/script";
import { GeistSans as geist } from "geist/font/sans";
import { connection } from "next/server";
import { EazoProvider } from "@eazo/sdk/react";
import { AppShell } from "@/components/app-shell";
import { cn } from "@/utils/utils";
import { Toaster } from "@/components/ui/sonner";
import { UserSyncEffect } from "@/components/user-profile/user-sync-effect";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { LocaleSyncEffect } from "@/components/i18n/locale-sync-effect";
import { getServerLocale } from "@/lib/i18n/server-preference";
import { getDevAuthScript } from "@/lib/auth/dev";

const SITE_URL = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : undefined;

// The platform stamps the real product title/description into .env at scaffold
// time (NEXT_PUBLIC_APP_TITLE / NEXT_PUBLIC_APP_DESCRIPTION). These drive the
// app's <title> / meta description. Fall back to a generic default when unset
// (e.g. local dev before any scaffold values are written).
const SITE_TITLE = process.env.NEXT_PUBLIC_APP_TITLE?.trim() || "Eazo App";
const SITE_DESCRIPTION =
  process.env.NEXT_PUBLIC_APP_DESCRIPTION?.trim() || "An app build by eazo.ai";

// Point-select bridge for the Creator Canvas. Loaded from the hosted, framework-
// agnostic runtime (`cdn.eazo.ai/platform-assets/inspector.js`) — the same file
// static apps use — so there is a single source of truth for the point-select
// behavior. It is self-guarding and stays completely inert unless the app is
// running inside the Creator iframe (`window.parent !== window`) and the parent
// arms it, so it has zero runtime cost in published/production builds.
const EAZO_INSPECTOR_SRC =
  "https://cdn.eazo.ai/platform-assets/inspector.js";

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: "https://eazo.ai/favicon.ico",
  },
  openGraph: {
    type: "website",
    siteName: "Eazo",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Read preview identity only at request time. Ordinary deployments retain static rendering.
  if (process.env.EAZO_TEMP_PREVIEW === "1" && !process.env.VERCEL) await connection();
  const locale = await getServerLocale();
  const devAuthScript = getDevAuthScript();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn("h-full antialiased", "font-sans", geist.variable)}
    >
      <body
        className="h-full flex flex-col"
        data-eazo-preview-inspector-runtime=""
      >
        {devAuthScript && (
          <Script id="eazo-dev-auth" strategy="beforeInteractive">
            {devAuthScript}
          </Script>
        )}
        <AppShell preview={children}>
          <I18nProvider initialLocale={locale}>
            <EazoProvider>
              <LocaleSyncEffect />
              <UserSyncEffect />
              <div className="eazo-app-root">{children}</div>
              <Toaster />
            </EazoProvider>
          </I18nProvider>
          <Script
            src={EAZO_INSPECTOR_SRC}
            strategy="afterInteractive"
            data-eazo-inspector="1"
          />
        </AppShell>
      </body>
    </html>
  );
}
