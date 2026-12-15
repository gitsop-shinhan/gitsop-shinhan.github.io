import { getRelativeTime } from '../utils/date.ts';

type DetailTranslationFn = (key: string, values?: Record<string, string>) => string;
type CommonTranslationFn = (key: string, params?: Record<string, number>) => string;

const toRelativeMetaTime = (
  value: string | undefined,
  tCommon: CommonTranslationFn,
) => {
  const relative = value ? getRelativeTime(value, tCommon) : undefined;
  if (!relative || relative === '-') {
    return undefined;
  }

  return relative;
};

export const resolveProjectDetailCreatedByName = (input: {
  createdByUserId?: string;
  creatorUserName?: string;
}) => {
  const creatorUserName = input.creatorUserName?.trim();
  if (creatorUserName) {
    return creatorUserName;
  }

  return input.createdByUserId?.trim() || undefined;
};

export const buildProjectDetailMetaItems = (input: {
  createdByName?: string;
  createdAt?: string;
  updatedAt?: string;
  tCommon: CommonTranslationFn;
  tDetail: DetailTranslationFn;
  metaValueKey?: string;
}) => {
  const createdByName = input.createdByName?.trim();
  const createdAt = toRelativeMetaTime(input.createdAt, input.tCommon);
  const updatedAt = toRelativeMetaTime(input.updatedAt, input.tCommon);
  const metaValueKey = input.metaValueKey ?? 'time';

  return [
    createdByName || '-',
    createdAt ? input.tDetail('metaCreated', { [metaValueKey]: createdAt }) : undefined,
    updatedAt ? input.tDetail('metaUpdated', { [metaValueKey]: updatedAt }) : undefined,
  ].filter((item): item is string => Boolean(item));
};
