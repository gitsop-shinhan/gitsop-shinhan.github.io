import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

// Static markup always starts in English. The browser restores the language preference.
export default getRequestConfig(async () => ({
  locale: routing.defaultLocale,
  messages: (await import('../../messages/en.json')).default,
  timeZone: 'Asia/Seoul',
}));
