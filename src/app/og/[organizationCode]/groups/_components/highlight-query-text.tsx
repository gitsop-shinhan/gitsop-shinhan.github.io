import type { ReactNode } from 'react';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const renderHighlightedQueryText = (
  value: string,
  query: string,
  highlightClassName: string,
): ReactNode => {
  const normalizedValue = value.trim();
  const normalizedQuery = query.trim();

  if (!normalizedValue || !normalizedQuery) {
    return value;
  }

  const pattern = new RegExp(`(${escapeRegExp(normalizedQuery)})`, 'gi');
  return value.split(pattern).map((segment, index) =>
    segment.toLowerCase() === normalizedQuery.toLowerCase()
      ? (
        <span key={`match-${segment}-${index}`} className={highlightClassName}>
          {segment}
        </span>
      )
      : segment);
};
