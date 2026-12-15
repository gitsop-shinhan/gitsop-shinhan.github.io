/**
 * 날짜 포맷 유틸리티 함수
 */

/**
 * 상대 시간 포맷 (예: "방금 전", "5분 전", "3시간 전")
 * @param dateString - ISO 날짜 문자열
 * @param t - useTranslations('common')의 반환값
 */
export function getRelativeTime(
  dateString: string,
  t: (key: string, params?: Record<string, number>) => string,
): string {
  if (!dateString) return '-';
  const now = new Date();
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '-';
  const diffMs = now.getTime() - date.getTime();
  if (diffMs < 0) return formatDateOnly(dateString);

  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffSecs < 60) return t('relativeTime.justNow');
  if (diffMins < 60) return t('relativeTime.minutesAgo', { minutes: diffMins });
  if (diffHours < 24) return t('relativeTime.hoursAgo', { hours: diffHours });
  if (diffDays < 7) return t('relativeTime.daysAgo', { days: diffDays });
  if (diffDays <= 30) return t('relativeTime.weeksAgo', { weeks: diffWeeks });
  if (diffMonths < 12) return t('relativeTime.monthsAgo', { months: diffMonths });
  return formatDateOnly(dateString);
}

/**
 * 날짜를 YYYY-MM-DD 형식으로 포맷
 */
export function formatDateOnly(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 날짜를 YYYY.MM.dd 형식으로 포맷
 */
export function formatDateOnlyWithDots(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}.${month}.${day}`;
}

/**
 * 날짜를 YYYY-MM-DD HH:mm 형식으로 포맷
 */
export function formatTimestamp(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  const hours = `${date.getHours()}`.padStart(2, '0');
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 날짜를 YYYY-MM-DD HH:mm:ss 형식으로 포맷
 */
export function formatTimestampWithSeconds(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  const hours = `${date.getHours()}`.padStart(2, '0');
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  const seconds = `${date.getSeconds()}`.padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * 상대 시간 표시 (12개월 미만), 이후면 YYYY-MM-DD 형식으로 표시
 * @param value - ISO 날짜 문자열
 * @param t - useTranslations('common')의 반환값
 */
export function formatRelativeOrDate(
  value: string | null | undefined,
  t: (key: string, params?: Record<string, number>) => string,
): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return getRelativeTime(value, t);
}

/**
 * 1년 미만은 상대 시간(분/시간/일/주/달), 1년 이상은 YYYY.MM.dd 형식으로 표시
 */
export function formatRelativeOrDateAfterYear(
  value: string | null | undefined,
  t: (key: string, params?: Record<string, number>) => string,
): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  if (diffMs < 0) return formatDateOnlyWithDots(value);

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  if (diffMinutes < 1) return t('relativeTime.justNow');
  if (diffMinutes < 60) return t('relativeTime.minutesAgo', { minutes: diffMinutes });

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return t('relativeTime.hoursAgo', { hours: diffHours });

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return t('relativeTime.daysAgo', { days: diffDays });
  if (diffDays < 30) return t('relativeTime.weeksAgo', { weeks: Math.floor(diffDays / 7) });
  if (diffDays < 365) return t('relativeTime.monthsAgo', { months: Math.floor(diffDays / 30) });

  return formatDateOnlyWithDots(value);
}
