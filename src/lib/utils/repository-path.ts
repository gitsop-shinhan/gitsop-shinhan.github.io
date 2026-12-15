export const NO_SUBGROUP_ROUTE_SEGMENT = '-';

const PLACEHOLDER_SUBGROUP_SEGMENTS = new Set(['', '-', '_']);

const normalizeSegment = (value?: string | null) => (value ?? '').trim();

export type RepositoryRouteParts = {
  mainCode: string;
  subCode: string;
  repoCode: string;
};

export const normalizeRepositorySubCode = (value?: string | null) => {
  const normalizedValue = normalizeSegment(value);
  return PLACEHOLDER_SUBGROUP_SEGMENTS.has(normalizedValue)
    ? NO_SUBGROUP_ROUTE_SEGMENT
    : normalizedValue;
};

export const isRepositorySubCodePlaceholder = (value?: string | null) => (
  normalizeRepositorySubCode(value) === NO_SUBGROUP_ROUTE_SEGMENT
);

export const parseRepositoryNamespacePath = (
  pathWithNamespace?: string | null,
): RepositoryRouteParts | null => {
  const segments = (pathWithNamespace ?? '')
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (segments.length < 2) {
    return null;
  }

  const repoCode = segments[segments.length - 1] ?? '';
  const groupSegments = segments.slice(0, -1);
  const mainCode = groupSegments[0] ?? '';
  const subCode = groupSegments.length > 1
    ? normalizeRepositorySubCode(groupSegments[1])
    : NO_SUBGROUP_ROUTE_SEGMENT;

  if (!mainCode || !repoCode) {
    return null;
  }

  return {
    mainCode,
    subCode,
    repoCode,
  };
};

export const buildRepositoryBasePath = (input: {
  organizationCode: string;
  mainCode: string;
  subCode?: string | null;
  repoCode: string;
}) => {
  const organizationCode = encodeURIComponent(input.organizationCode);
  const mainCode = encodeURIComponent(input.mainCode);
  const subCode = encodeURIComponent(normalizeRepositorySubCode(input.subCode));
  const repoCode = encodeURIComponent(input.repoCode);

  return `/og/${organizationCode}/groups/${mainCode}/${subCode}/${repoCode}`;
};

export const buildRepositoryDisplayLabel = (routeInfo: RepositoryRouteParts) => {
  const segments = [routeInfo.mainCode];

  if (!isRepositorySubCodePlaceholder(routeInfo.subCode)) {
    segments.push(routeInfo.subCode);
  }

  segments.push(routeInfo.repoCode);

  return segments.join('/');
};
