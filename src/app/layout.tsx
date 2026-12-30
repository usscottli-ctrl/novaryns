import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { GeistSans } from "geist/font/sans";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { AppShell } from "@/components/app-shell";
import { LocaleProvider } from "@/lib/i18n/locale-context";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { PaymentProvider } from "@/lib/payment-context";
import { BrandProvider } from "@/lib/brand-context";
import { getRuntimeBrand } from "@/lib/brand-runtime";
import { PriceProvider } from "@/lib/price-context";
import { setI18nBrand } from "@/lib/i18n/dict";
import { getPriceOverrides } from "@/lib/price-overrides";
import { isConfigured } from "@/lib/setup";
import { BRAND, BRAND_FAVICON } from "@/lib/brand";
import { AuthModalProvider } from "@/lib/auth-modal-context";
import { AuthModal } from "@/components/auth-modal";
import { ToastProvider } from "@/components/ui/toast";

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getRuntimeBrand();
  const name = brand.name || BRAND;
  return {
    title: `${name} — Open-Source AI E-Commerce Visual Studio`,
    description: `${name} Ultra Community Edition: self-hosted AI product photography, full listing suites, smart cutout, HD upscale, and conversational editing.`,
    icons: { icon: BRAND_FAVICON, shortcut: BRAND_FAVICON, apple: BRAND_FAVICON },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = headers().get("x-pathname") || "";
  if (pathname !== "/setup" && !(await isConfigured())) {
    redirect("/setup");
  }

  const locale = getServerLocale();
  const brand = await getRuntimeBrand();
  setI18nBrand(brand.name);
  const prices = await getPriceOverrides();

  return (
    <html lang={locale === "en" ? "en" : "zh-CN"} className={`${GeistSans.variable} dark`}>
      <body className="min-h-screen bg-[#0D0F12] font-sans text-[#ECEEF2] antialiased">
        <LocaleProvider initialLocale={locale}>
          <PaymentProvider rechargeEnabled={false} pro={false} official={false} cloudTenant={false}>
            <BrandProvider
              name={brand.name}
              logo={brand.logo}
              logoHasText={brand.logoHasText}
            >
              <PriceProvider prices={prices}>
                <AuthProvider>
                  <AuthModalProvider>
                    <ToastProvider>
                      <AppShell>{children}</AppShell>
                      <Suspense fallback={null}>
                        <AuthModal />
                      </Suspense>
                    </ToastProvider>
                  </AuthModalProvider>
                </AuthProvider>
              </PriceProvider>
            </BrandProvider>
          </PaymentProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
