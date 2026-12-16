import en from '../../messages/en.json';
import ko from '../../messages/ko.json';
import { routing } from './routing';

const feedback = { en: en.feedback, ko: ko.feedback };

// API helpers and asynchronous actions run outside React. Read the active
// language when reporting the result, not when the module is loaded.
export function clientFeedback(key: keyof typeof en.feedback) {
  const locale = typeof document === 'undefined' ? routing.defaultLocale : document.documentElement.lang;
  return feedback[locale === 'ko' ? 'ko' : 'en'][key];
}
