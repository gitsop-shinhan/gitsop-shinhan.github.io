export type ApprovalMembersGroup = {
  id?: number | string;
  name?: string;
  path?: string;
  full_path?: string;
  fullPath?: string;
};

const NO_SUBGROUP_ROUTE_SEGMENT = '-';

const normalizeCaseInsensitiveText = (value?: string | null) => {
  return (value ?? '').trim().toLowerCase();
};

const isRepositorySubCodePlaceholder = (value?: string | null) => {
  const normalized = (value ?? '').trim();
  return normalized === '' || normalized === NO_SUBGROUP_ROUTE_SEGMENT || normalized === '_';
};

const isGroupCodeMatch = (group: ApprovalMembersGroup | undefined, code?: string | null) => {
  if (!group) {
    return false;
  }

  const targetCode = normalizeCaseInsensitiveText(code);
  if (!targetCode) {
    return false;
  }

  const name = normalizeCaseInsensitiveText(group.name);
  const path = normalizeCaseInsensitiveText(group.path);
  const fullPath = normalizeCaseInsensitiveText(group.full_path || group.fullPath);
  const fullPathLeaf = fullPath.split('/').filter(Boolean).pop() || '';

  return (
    targetCode === name
    || targetCode === path
    || targetCode === fullPath
    || targetCode === fullPathLeaf
  );
};

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.floor(parsed);
};

export const resolveApprovalRootGroupId = ({
  mainCode,
  rootGroups,
}: {
  mainCode?: string | null;
  rootGroups: ApprovalMembersGroup[];
}) => {
  const rootGroup = rootGroups.find((group) => isGroupCodeMatch(group, mainCode));
  return toPositiveInteger(rootGroup?.id);
};

export const resolveApprovalSubGroupId = ({
  subCode,
  subGroups,
}: {
  subCode?: string | null;
  subGroups: ApprovalMembersGroup[];
}) => {
  const subGroup = subGroups.find((group) => isGroupCodeMatch(group, subCode));
  return toPositiveInteger(subGroup?.id);
};

export const resolveApprovalMembersGroupId = ({
  mainCode,
  subCode,
  rootGroups,
  subGroups,
}: {
  mainCode?: string | null;
  subCode?: string | null;
  rootGroups: ApprovalMembersGroup[];
  subGroups: ApprovalMembersGroup[];
}) => {
  const rootGroupId = resolveApprovalRootGroupId({
    mainCode,
    rootGroups,
  });
  if (!rootGroupId) {
    return undefined;
  }

  if (isRepositorySubCodePlaceholder(subCode)) {
    return rootGroupId;
  }

  return resolveApprovalSubGroupId({
    subCode,
    subGroups,
  });
};
