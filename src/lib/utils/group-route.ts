const PLACEHOLDER_SEGMENTS = new Set(['', '_', '-']);

const normalizeOptionalSegment = (value?: string) => {
  const trimmedValue = value?.trim();
  if (!trimmedValue || PLACEHOLDER_SEGMENTS.has(trimmedValue)) {
    return undefined;
  }

  return trimmedValue;
};

export const encodeGroupRouteSegment = (value: string) => encodeURIComponent(value);

export const buildGroupsHomePath = (organizationCode: string) => {
  return `/og/${encodeGroupRouteSegment(organizationCode)}/groups`;
};

export const buildGroupBrowsePath = (input: {
  organizationCode: string;
  rootGroupName?: string;
  subGroupName?: string;
}) => {
  const basePath = buildGroupsHomePath(input.organizationCode);
  const rootGroupName = normalizeOptionalSegment(input.rootGroupName);
  const subGroupName = normalizeOptionalSegment(input.subGroupName);

  if (!rootGroupName) {
    return basePath;
  }

  if (!subGroupName) {
    return `${basePath}/${encodeGroupRouteSegment(rootGroupName)}`;
  }

  return `${basePath}/${encodeGroupRouteSegment(rootGroupName)}/${encodeGroupRouteSegment(subGroupName)}`;
};

export const buildCreateRepoRequestPath = (input: {
  organizationCode: string;
  rootGroupName?: string;
  subGroupName?: string;
}) => {
  const basePath = buildGroupsHomePath(input.organizationCode);
  const rootGroupName = normalizeOptionalSegment(input.rootGroupName);
  const subGroupName = normalizeOptionalSegment(input.subGroupName);

  if (!rootGroupName) {
    return `${basePath}/_/_/-/new`;
  }

  if (!subGroupName) {
    return `${basePath}/${encodeGroupRouteSegment(rootGroupName)}/_/-/new`;
  }

  return `${basePath}/${encodeGroupRouteSegment(rootGroupName)}/${encodeGroupRouteSegment(subGroupName)}/-/new`;
};

export const buildGroupMembersPath = (input: {
  organizationCode: string;
  rootGroupName: string;
  subGroupName: string;
}) => {
  return `${buildGroupBrowsePath(input)}/-/members`;
};
