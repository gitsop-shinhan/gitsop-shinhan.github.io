import type { Metadata } from 'next';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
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
    icon: '/assets/images/solgit-logo-symbol.svg',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${pretendard.className} ${pretendard.variable} ${jetbrainsMono.variable}`}>
      <body>
        <NuqsAdapter>
          <NextIntlClientProvider messages={messages}>
            <AntdRegistry hashPriority="high">
              <Providers>
                {children}
              </Providers>
            </AntdRegistry>
          </NextIntlClientProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
