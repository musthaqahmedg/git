import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';
import { Toaster } from '@/components/toaster';
import { LanguageSwitch } from '@/components/language-switch';
import { LanguageProvider } from '@/lib/i18n/client';
import { getLang } from '@/lib/i18n/server';
import { dictionaries } from '@/lib/i18n/dict';

export const metadata: Metadata = {
  title: 'NearHand: help from someone nearby',
  description:
    'Book drivers, plumbers and electricians near you in Palakkad, or find work close to home.',
  applicationName: 'NearHand',
  appleWebApp: { capable: true, title: 'NearHand', statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  themeColor: '#1e4d2b',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const t = dictionaries[lang];

  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Anek+Latin:wdth,wght@75..125,400..800&family=Anek+Malayalam:wdth,wght@75..125,400..800&display=swap"
        />
      </head>
      <body>
        <LanguageProvider initial={lang}>
          <header className="border-b border-line bg-ground">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
              <Link href="/" className="type-board text-2xl text-paddy">
                NearHand
              </Link>
              <div className="flex items-center gap-1 sm:gap-4">
                <nav className="hidden items-center gap-4 font-medium sm:flex">
                  <Link href="/auth?type=customer" className="rounded px-2 py-1 text-muted hover:text-ink">
                    {t.nav.bookHelp}
                  </Link>
                  <Link href="/auth?type=driver" className="rounded px-2 py-1 text-muted hover:text-ink">
                    {t.nav.findWork}
                  </Link>
                </nav>
                <LanguageSwitch />
              </div>
            </div>
          </header>
          {children}
          <Toaster />
        </LanguageProvider>
      </body>
    </html>
  );
}
