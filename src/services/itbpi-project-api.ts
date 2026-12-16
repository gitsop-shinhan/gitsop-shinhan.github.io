import { clientFeedback } from '@/i18n/client-feedback';
import { toRecord, toRecordArray, toText, type RawRecord } from '@/lib/normalizers/primitive';
import { getApiClient, getProjectItbpiMembers, getProjectMapping } from '@/services/apis';

export type ItbpiProjectMappingItem = {
  projectCode: string;
  projectName: string;
  projectStartDate?: string;
  projectEndDate?: string;
  managerUserId?: string;
};

export type ItbpiProjectMemberItem = {
  userId: string;
  userNm: string;
  userProfiles?: string;
  deptNm?: string;
  companyNm?: string;
  authCode?: string;
  userRoleCode?: string;
  userRoleCodeNm?: string;
};

const extractResultList = (source: unknown): RawRecord[] => {
  const root = toRecord(source);
  const result = toRecord(root?.result);
  if (!result || !Array.isArray(result.itbpiList)) {
    throw new Error(clientFeedback('itbpiList'));
  }

  return toRecordArray(result.itbpiList);
};

const extractUserList = (source: unknown): RawRecord[] => {
  const root = toRecord(source);
  const result = toRecord(root?.result);
  return toRecordArray(result?.users);
};

const normalizeProjectDate = (value: unknown): string | undefined => {
  if (value instanceof Date) {
    const timestamp = value.getTime();
    if (Number.isNaN(timestamp)) {
      return undefined;
    }

    const year = String(value.getFullYear());
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const text = typeof value === 'number'
    ? String(Math.trunc(value))
    : toText(value);
  if (!text) {
    return undefined;
  }

  const digitsOnly = text.replace(/\D/g, '');
  if (digitsOnly.length >= 8) {
    return `${digitsOnly.slice(0, 4)}-${digitsOnly.slice(4, 6)}-${digitsOnly.slice(6, 8)}`;
  }

  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  const year = String(parsed.getFullYear());
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const resolveProjectStartDate = (record: RawRecord) => {
  return normalizeProjectDate(record.rlBegDate);
};

const resolveProjectEndDate = (record: RawRecord) => {
  return normalizeProjectDate(record.rlEndDate);
};

export async function fetchItbpiProjectMappings(): Promise<ItbpiProjectMappingItem[]> {
  try {
    const response = await getProjectMapping(getApiClient(), {
      pathParams: {},
    });

    const records = extractResultList(response);
    const itemsByProjectCode = new Map<string, ItbpiProjectMappingItem>();

    for (const record of records) {
      const projectCode = toText(record.prjCd) ?? toText(record.prjNm);
      const projectName = toText(record.prjNm);
      const projectStartDate = resolveProjectStartDate(record);
      const projectEndDate = resolveProjectEndDate(record);
      const managerUserId = toText(record.userId) ?? undefined;

      if (!projectCode || !projectName) {
        continue;
      }

      const existingItem = itemsByProjectCode.get(projectCode);
      if (existingItem) {
        itemsByProjectCode.set(projectCode, {
          ...existingItem,
          projectName: existingItem.projectName || projectName,
          projectStartDate: existingItem.projectStartDate ?? projectStartDate,
          projectEndDate: existingItem.projectEndDate ?? projectEndDate,
          managerUserId: existingItem.managerUserId ?? managerUserId,
        });
        continue;
      }

      itemsByProjectCode.set(projectCode, {
        projectCode,
        projectName,
        projectStartDate,
        projectEndDate,
        managerUserId,
      });
    }
    return Array.from(itemsByProjectCode.values());
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(clientFeedback('itbpiList'));
  }
}

export async function fetchItbpiProjectMembers(projectCode: string): Promise<ItbpiProjectMemberItem[]> {
  const trimmedProjectCode = projectCode.trim();
  if (!trimmedProjectCode) {
    return [];
  }

  try {
    const response = await getProjectItbpiMembers(getApiClient(), {
      pathParams: {},
      query: {
        prjCd: trimmedProjectCode,
      },
    });

    const records = extractUserList(response);
    const items: ItbpiProjectMemberItem[] = [];
    const seenUserIds = new Set<string>();

    for (const record of records) {
      const userId = toText(record.userId);
      if (!userId || seenUserIds.has(userId)) {
        continue;
      }

      seenUserIds.add(userId);
      items.push({
        userId,
        userNm: toText(record.userNm) ?? userId,
        userProfiles: toText(record.userProfiles) ?? undefined,
        deptNm: toText(record.deptNm) ?? undefined,
        companyNm: toText(record.companyNm) ?? undefined,
        authCode: toText(record.authCode) ?? undefined,
        userRoleCode: toText(record.userRoleCode) ?? undefined,
        userRoleCodeNm: toText(record.userRoleCodeNm) ?? undefined,
      });
    }

    return items;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(clientFeedback('itbpiMembers'));
  }
}
