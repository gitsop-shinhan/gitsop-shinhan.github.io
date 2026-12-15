import { sitePath } from '@/lib/utils/site-path';
import type { Metadata } from 'next';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Suspense } from 'react';
import LocaleProvider from '@/i18n/locale-provider';
import Providers from './providers';
import './globals.css';
import localFont from 'next/font/local'

const pretendard = localFont({
  src: '../fonts/PretendardVariable.woff2',
  display: 'swap',
  weight: '45 920',
  variable: '--font-pretendard',
})

const jetbrainsMono = localFont({
  src: '../fonts/JetBrainsMono-VariableFont_wght.ttf',
  display: 'swap',
  weight: '100 800',
  style: 'normal',
  variable: '--font-family-code',
})

export const metadata: Metadata = {
  title: 'GitSop',
  description: 'A GitLab-like project management platform',
  icons: {
    icon: sitePath('/assets/images/solgit-logo-symbol.svg'),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${pretendard.className} ${pretendard.variable} ${jetbrainsMono.variable}`}>
      <body>
        <Suspense fallback={null}>
          <NuqsAdapter>
            <LocaleProvider>
              <AntdRegistry hashPriority="high">
                <Providers>{children}</Providers>
              </AntdRegistry>
            </LocaleProvider>
          </NuqsAdapter>
        </Suspense>
      </body>
    </html>
  );
}
