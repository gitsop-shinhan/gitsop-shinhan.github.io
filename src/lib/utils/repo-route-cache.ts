import { normalizeCaseInsensitiveText } from '@/lib/utils/text-normalization';
import { normalizeRepositorySubCode } from '@/lib/utils/repository-path';

const normalizeSegment = (value?: string | null) => (value ?? '').trim();

const normalizeSubCode = (value?: string | null) => {
  return normalizeRepositorySubCode(value);
};

export const buildRepositoryGroupPath = (
  mainCode: string,
  subCode?: string,
) => {
  const normalizedMainCode = normalizeSegment(mainCode);
  const normalizedSubCode = normalizeSubCode(subCode);

  if (!normalizedMainCode) {
    return '';
  }

  return normalizedSubCode === '-'
    ? normalizedMainCode
    : `${normalizedMainCode}/${normalizedSubCode}`;
};

export const normalizeRepositoryGroupPath = (groupPath?: string | null) => {
  return (groupPath ?? '')
    .split('/')
    .map((segment) => normalizeCaseInsensitiveText(segment))
    .filter(Boolean)
    .join('/');
};
