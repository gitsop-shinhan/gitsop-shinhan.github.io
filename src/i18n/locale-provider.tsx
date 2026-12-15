'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import en from '../../messages/en.json';
import ko from '../../messages/ko.json';
import { routing, type Locale } from './routing';

const messages = { en, ko };
const LocaleContext = createContext<(locale: string) => void>(() => {});
export const useChangeLocale = () => useContext(LocaleContext);

export default function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(routing.defaultLocale);

  useEffect(() => {
    const saved = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=(en|ko)(?:;|$)/)?.[1];
    if (saved === 'ko' || saved === 'en') setLocale(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function changeLocale(value: string) {
    if (value !== 'ko' && value !== 'en') return;
    document.cookie = `NEXT_LOCALE=${value}; path=${process.env.NEXT_PUBLIC_BASE_PATH || '/'}; max-age=31536000; SameSite=Lax`;
    setLocale(value);
  }

  return (
    <LocaleContext.Provider value={changeLocale}>
      <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Asia/Seoul">
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}
