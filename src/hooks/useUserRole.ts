'use client';

import { useMemo } from 'react';
import { useAuth } from '@/lib/providers/auth-provider';
import { isManagerRole, isDeveloperRole } from '@/lib/constants/auth';

/**
 * 현재 로그인 사용자의 프로젝트 역할 정보를 반환하는 훅.
 *
 * - `userRoleCode` : 원본 역할 코드 (PJM1 | PJL1 | DEV1 | …)
 * - `isManager`    : PM 또는 PL 여부
 * - `isDeveloper`  : Developer 여부
 */
export function useUserRole() {
  const { user } = useAuth();

  return useMemo(() => {
    const userRoleCode: string | undefined = user?.userRoleCode;
    return {
      userRoleCode,
      isManager: isManagerRole(userRoleCode),
      isDeveloper: isDeveloperRole(userRoleCode),
    };
  }, [user?.userRoleCode]);
}
