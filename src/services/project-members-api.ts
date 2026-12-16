import { clientFeedback } from '@/i18n/client-feedback';
import {
  deleteProjectProjectIdMembers,
  getProjectProjectIdMembers,
  updateProjectProjectIdMembers,
} from '@gitsop/api-sdk';
import { toRecord, toRecordArray, toText, type RawRecord } from '@/lib/normalizers/primitive';
import { getApiClient } from '@/services/apis';

export type ProjectMemberItem = {
  userId: string;
  userNm: string;
  deptNm?: string;
  companyNm?: string;
  authCode?: string;
  userRoleCode?: string;
  userRoleCodeNm?: string;
};

const toRequestError = (error: unknown, fallbackMessage: string): Error => {
  if (error instanceof Error && error.message) {
    return error;
  }
  return new Error(fallbackMessage);
};

const withTimeout = async <T>(promise: Promise<T>, timeoutMs: number, timeoutMessage: string): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
    });
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
};

const extractUserList = (source: unknown): RawRecord[] => {
  const root = toRecord(source);
  const result = toRecord(root?.result);
  return toRecordArray(result?.userList);
};

const normalizeProjectMember = (source: RawRecord): ProjectMemberItem | null => {
  const userId = toText(source.userId);
  if (!userId) {
    return null;
  }

  return {
    userId,
    userNm: toText(source.userNm) ?? userId,
    deptNm: toText(source.deptNm) ?? undefined,
    companyNm: toText(source.companyNm) ?? undefined,
    authCode: toText(source.authCode) ?? undefined,
    userRoleCode: toText(source.userRoleCode) ?? undefined,
    userRoleCodeNm: toText(source.userRoleCodeNm) ?? undefined,
  };
};

const normalizeUserIds = (userIds: string[]) => {
  return Array.from(new Set(userIds.map((value) => value.trim()).filter(Boolean)));
};

export async function fetchProjectMembers(projectId: number): Promise<ProjectMemberItem[]> {
  const numericProjectId = Number(projectId);
  if (!Number.isFinite(numericProjectId) || numericProjectId <= 0) {
    return [];
  }

  try {
    const response = await withTimeout(
      getProjectProjectIdMembers(getApiClient(), {
        pathParams: { projectId: numericProjectId },
      }),
      15_000,
      clientFeedback('memberDelay'),
    );

    return extractUserList(response)
      .map(normalizeProjectMember)
      .filter((member): member is ProjectMemberItem => Boolean(member));
  } catch (error) {
    throw toRequestError(error, clientFeedback('projectMembers'));
  }
}

export async function replaceProjectMembers(projectId: number, userIds: string[]): Promise<void> {
  const numericProjectId = Number(projectId);
  if (!Number.isFinite(numericProjectId) || numericProjectId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  const normalizedUserIds = normalizeUserIds(userIds);

  try {
    await withTimeout(
      updateProjectProjectIdMembers(getApiClient(), {
        pathParams: { projectId: numericProjectId },
        body: {
          userIds: normalizedUserIds.join(','),
        },
      }),
      15_000,
      clientFeedback('updateMemberDelay'),
    );
  } catch (error) {
    throw toRequestError(error, clientFeedback('updateMember'));
  }
}

export async function deleteProjectMembers(projectId: number, userIds: string[]): Promise<void> {
  const numericProjectId = Number(projectId);
  if (!Number.isFinite(numericProjectId) || numericProjectId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  const normalizedUserIds = normalizeUserIds(userIds);
  if (normalizedUserIds.length === 0) {
    return;
  }

  try {
    await withTimeout(
      deleteProjectProjectIdMembers(getApiClient(), {
        pathParams: { projectId: numericProjectId },
        body: {
          userIds: normalizedUserIds.join(','),
        },
      }),
      15_000,
      clientFeedback('removeMemberDelay'),
    );
  } catch (error) {
    throw toRequestError(error, clientFeedback('removeMember'));
  }
}
