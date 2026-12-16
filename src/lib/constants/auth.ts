// ---------------------------------------------------------------------------
// 프로젝트 역할 코드 상수
// ---------------------------------------------------------------------------

/** PM (프로젝트 매니저) */
export const PROJECT_ROLE_PM = 'PJM1';

/** PL (프로젝트 리더) */
export const PROJECT_ROLE_PL = 'PJL1';

/** Developer (개발자) */
export const PROJECT_ROLE_DEV = 'DEV1';

/** 프로젝트 역할 코드 목록 */
export const PROJECT_ROLE_CODES = [PROJECT_ROLE_PM, PROJECT_ROLE_PL, PROJECT_ROLE_DEV] as const;

/** 프로젝트 역할 코드 타입 */
export type ProjectRoleCode = typeof PROJECT_ROLE_CODES[number];

/** 프로젝트 역할 기본 라벨 */
export const PROJECT_ROLE_LABEL_BY_CODE: Record<ProjectRoleCode, string> = {
  [PROJECT_ROLE_PM]: 'Project Manager',
  [PROJECT_ROLE_PL]: 'PL',
  [PROJECT_ROLE_DEV]: 'Developer',
};

/** 관리 권한이 있는 역할 (PM, PL) */
export const MANAGER_ROLES = [PROJECT_ROLE_PM, PROJECT_ROLE_PL] as const;

const PROJECT_ROLE_ORDER = new Map<string, number>(
  PROJECT_ROLE_CODES.map((roleCode, index) => [roleCode, index]),
);

const normalizeText = (value?: string | null): string | undefined => {
  const trimmed = value?.trim();
  return trimmed || undefined;
};

const getProjectRoleSortOrder = (roleCode: string): number => {
  return PROJECT_ROLE_ORDER.get(roleCode) ?? Number.MAX_SAFE_INTEGER;
};

export interface ProjectRoleSource {
  userRoleCode?: string | null;
  userRoleCodeNm?: string | null;
}

export interface ProjectRoleOption {
  value: string;
  label: string;
}

/** 프로젝트 역할의 표시 라벨 반환 (API 라벨 우선, 없으면 기본 라벨 fallback) */
export function getProjectRoleLabel(userRoleCode?: string | null, userRoleCodeNm?: string | null): string {
  const roleLabel = normalizeText(userRoleCodeNm);
  if (roleLabel) {
    return roleLabel;
  }

  const roleCode = normalizeText(userRoleCode);
  if (!roleCode) {
    return '-';
  }

  return PROJECT_ROLE_LABEL_BY_CODE[roleCode as ProjectRoleCode] ?? roleCode;
}

/** 프로젝트 역할 필터 옵션 생성 */
export function getProjectRoleOptions(
  roles: ReadonlyArray<ProjectRoleSource>,
  options: { includeKnownRoles?: boolean } = {},
): ProjectRoleOption[] {
  const roleLabelByCode = new Map<string, string>();
  const includeKnownRoles = options.includeKnownRoles ?? true;

  if (includeKnownRoles) {
    PROJECT_ROLE_CODES.forEach((roleCode) => {
      roleLabelByCode.set(roleCode, PROJECT_ROLE_LABEL_BY_CODE[roleCode]);
    });
  }

  roles.forEach((role) => {
    const roleCode = normalizeText(role.userRoleCode);
    if (!roleCode) {
      return;
    }

    const nextLabel = getProjectRoleLabel(roleCode, role.userRoleCodeNm);
    const existingLabel = roleLabelByCode.get(roleCode);

    if (!existingLabel) {
      roleLabelByCode.set(roleCode, nextLabel);
      return;
    }

    // 기존 값이 코드 fallback일 때만 API 라벨로 덮어쓴다.
    if (existingLabel === roleCode && nextLabel !== roleCode) {
      roleLabelByCode.set(roleCode, nextLabel);
    }
  });

  return Array.from(roleLabelByCode.entries())
    .map(([value, label]) => ({ value, label }))
    .sort((left, right) => {
      const orderDiff = getProjectRoleSortOrder(left.value) - getProjectRoleSortOrder(right.value);
      if (orderDiff !== 0) {
        return orderDiff;
      }
      return left.label.localeCompare(right.label);
    });
}

/** userRoleCode가 관리 권한인지 확인 */
export function isManagerRole(userRoleCode?: string | null): boolean {
  return MANAGER_ROLES.includes(userRoleCode as typeof MANAGER_ROLES[number]);
}

/** userRoleCode가 Developer인지 확인 */
export function isDeveloperRole(userRoleCode?: string | null): boolean {
  return userRoleCode === PROJECT_ROLE_DEV;
}
