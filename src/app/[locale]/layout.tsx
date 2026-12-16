import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { JetBrains_Mono, Manrope, Unbounded } from 'next/font/google';
import { isLocale, locales } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { site } from '@/config/site';
import '@/styles/globals.css';

const unbounded = Unbounded({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-unbounded',
  display: 'swap',
});
const manrope = Manrope({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-manrope',
  display: 'swap',
});
const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: '#050707',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: { tr: '/tr', en: '/en', 'x-default': '/tr' },
    },
    openGraph: {
      type: 'website',
      siteName: site.name,
      title: dict.meta.title,
      description: dict.meta.description,
      locale: locale === 'tr' ? 'tr_TR' : 'en_US',
      url: `/${locale}`,
    },
    twitter: { card: 'summary_large_image', title: dict.meta.title, description: dict.meta.description },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.url,
    slogan: locale === 'tr' ? 'Dijital Çözüm Ortağınız' : 'Your Digital Solution Partner',
    telephone: site.phoneDisplay,
    ...(site.email ? { email: site.email } : {}),
    makesOffer: Object.values(dict.services.items).map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.title, description: s.description },
    })),
  };

  return (
    <html lang={locale} className={`${unbounded.variable} ${manrope.variable} ${jetbrains.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
