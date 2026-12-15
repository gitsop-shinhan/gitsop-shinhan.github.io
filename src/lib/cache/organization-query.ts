import { normalizeCaseInsensitiveText } from '@/lib/utils/text-normalization';

export const buildOrganizationQueryKey = <
  TRoot extends string,
  TRest extends readonly unknown[],
>(
  organizationCode: string,
  root: TRoot,
  ...rest: TRest
) => [root, organizationCode, ...rest] as const;

export const buildOrganizationMemoryCacheKey = (
  organizationCode: string,
  ...parts: Array<string | number>
) => {
  return [
    normalizeCaseInsensitiveText(organizationCode),
    ...parts.map((part) => normalizeCaseInsensitiveText(String(part))),
  ].join('::');
};
