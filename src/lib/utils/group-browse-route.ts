export type GroupsBrowsePathLevel =
  | { level: 'root' }
  | { level: 'rootGroup'; rootGroupName: string; rootGroupId?: number }
  | {
    level: 'subGroup';
    rootGroupName: string;
    subGroupName: string;
    rootGroupId?: number;
    subGroupId?: number;
  };

type GroupClickTarget = {
  id: number;
  name: string;
};

const PLACEHOLDER_SEGMENTS = new Set(['', '_', '-']);

const normalizeOptionalSegment = (value?: string) => {
  const trimmedValue = value?.trim();
  if (!trimmedValue || PLACEHOLDER_SEGMENTS.has(trimmedValue)) {
    return undefined;
  }

  return trimmedValue;
};

const encodeGroupRouteSegment = (value: string) => encodeURIComponent(value);

export const buildGroupsBrowsePathFromLevel = (input: {
  organizationCode: string;
  browseLevel: GroupsBrowsePathLevel;
}) => {
  const basePath = `/og/${encodeGroupRouteSegment(input.organizationCode)}/groups`;

  if (input.browseLevel.level === 'root') {
    return basePath;
  }

  const rootGroupName = normalizeOptionalSegment(input.browseLevel.rootGroupName);
  const subGroupName = normalizeOptionalSegment(
    input.browseLevel.level === 'subGroup' ? input.browseLevel.subGroupName : undefined,
  );

  if (!rootGroupName) {
    return basePath;
  }

  if (!subGroupName) {
    return `${basePath}/${encodeGroupRouteSegment(rootGroupName)}`;
  }

  return `${basePath}/${encodeGroupRouteSegment(rootGroupName)}/${encodeGroupRouteSegment(subGroupName)}`;
};

export const getNextGroupsBrowseLevelFromGroupClick = (
  currentLevel: GroupsBrowsePathLevel,
  nextGroup: GroupClickTarget,
): GroupsBrowsePathLevel | null => {
  if (currentLevel.level === 'root') {
    return {
      level: 'rootGroup',
      rootGroupId: nextGroup.id,
      rootGroupName: nextGroup.name,
    };
  }

  if (currentLevel.level === 'rootGroup' && currentLevel.rootGroupId) {
    return {
      level: 'subGroup',
      rootGroupId: currentLevel.rootGroupId,
      rootGroupName: currentLevel.rootGroupName,
      subGroupId: nextGroup.id,
      subGroupName: nextGroup.name,
    };
  }

  return null;
};
