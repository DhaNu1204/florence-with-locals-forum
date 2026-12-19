import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { AuthProvider } from "@/lib/supabase/auth-context";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { GoogleAnalytics } from "@/components/layout/GoogleAnalytics";
import SentryUserProvider from "@/components/SentryUserProvider";
import { createClient } from "@/lib/supabase/server";
import { getI18n } from "@/lib/i18n/server";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { localeTags, ogLocales } from "@/lib/i18n/config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const { locale, t } = getI18n();
  return {
    title: {
      default: t.meta.siteName,
      template: `%s | ${t.meta.siteName}`,
    },
    description: t.meta.siteDescription,
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://forum.florencewithlocals.com"
    ),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/icon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/manifest.webmanifest",
    openGraph: {
      type: "website",
      locale: ogLocales[locale],
      siteName: t.meta.siteName,
      images: ["/api/og"],
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

async function getCategories() {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("categories")
      .select("id, name, slug, icon, color")
      .eq("is_active", true)
      .order("display_order");
    return data ?? [];
  } catch {
    // DB not connected yet — return empty array so the app still renders
    return [];
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await getCategories();
  const { locale, t } = getI18n();

  return (
    <html lang={localeTags[locale]} className={`${inter.variable} ${playfair.variable} overflow-x-hidden`}>
      <body className="font-body text-dark-text bg-warm-cream antialiased overflow-x-hidden max-w-[100vw]">
        <I18nProvider locale={locale} messages={t}>
        <AuthProvider>
          <SentryUserProvider />
          <div className="flex min-h-screen flex-col w-full max-w-full">
            <Navbar categories={categories} />
            <main className="flex-1 w-full min-w-0 max-w-full overflow-x-hidden">{children}</main>
            <Footer />
            <CookieConsent />
            <GoogleAnalytics />
          </div>
        </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
