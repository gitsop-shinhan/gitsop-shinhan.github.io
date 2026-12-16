import { clientFeedback } from '@/i18n/client-feedback';
import {
  getApiClient,
  getMgntUserInfo,
  getMgntUserUserIdByUserId,
} from '@/services/apis';
import {
  toRecord,
  toRecordArray,
  toText,
  type RawRecord,
} from '@/lib/normalizers/primitive';

export type MgntUserOption = {
  value: string;
  label: string;
  userNm: string;
  userProfiles?: string;
  deptNm?: string;
  companyNm?: string;
  authCode?: string;
  userRoleCode?: string;
  userRoleCodeNm?: string;
};

export type MgntUserDetail = {
  lookupUserId: string;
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
  const resultList = result?.resultList;
  const listFromResultList = toRecordArray(resultList);
  if (listFromResultList.length > 0) {
    return listFromResultList;
  }

  const singleResultList = toRecord(resultList);
  if (singleResultList) {
    return [singleResultList];
  }

  const userList = result?.userList;
  const listFromUserList = toRecordArray(userList);
  if (listFromUserList.length > 0) {
    return listFromUserList;
  }

  const singleUserList = toRecord(userList);
  if (singleUserList) {
    return [singleUserList];
  }

  return [];
};

const normalizeMgntUserOption = (record: RawRecord): MgntUserOption | null => {
  const userId = toText(record.userId);
  if (!userId) {
    return null;
  }

  const userName = toText(record.userNm) ?? userId;
  const userProfiles = toText(record.userProfiles);
  const deptName = toText(record.deptNm);
  const companyName = toText(record.companyNm);
  const authCode = toText(record.authCode);
  const userRoleCode = toText(record.userRoleCode);
  const userRoleCodeNm = toText(record.userRoleCodeNm);

  return {
    value: userId,
    label: deptName ? `${userName} (${deptName})` : userName,
    userNm: userName,
    userProfiles: userProfiles ?? undefined,
    deptNm: deptName ?? undefined,
    companyNm: companyName ?? undefined,
    authCode: authCode ?? undefined,
    userRoleCode: userRoleCode ?? undefined,
    userRoleCodeNm: userRoleCodeNm ?? undefined,
  };
};

const normalizeMgntUserDetail = (
  record: RawRecord,
  lookupUserId: string,
): MgntUserDetail | null => {
  const option = normalizeMgntUserOption(record);
  if (!option) {
    return null;
  }

  return {
    lookupUserId,
    userId: option.value,
    userNm: option.userNm,
    userProfiles: option.userProfiles,
    deptNm: option.deptNm,
    companyNm: option.companyNm,
    authCode: option.authCode,
    userRoleCode: option.userRoleCode,
    userRoleCodeNm: option.userRoleCodeNm,
  };
};

export async function searchMgntUserOptions(keyword: string): Promise<MgntUserOption[]> {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return [];
  }

  try {
    const isUserIdKeyword = Number.isFinite(Number(trimmed));
    const response = await getMgntUserInfo(getApiClient(), {
      pathParams: {},
      query: {
        userId: isUserIdKeyword ? trimmed : '',
        userNm: isUserIdKeyword ? '' : trimmed,
      },
    });

    const records = extractResultList(response);
    const options: MgntUserOption[] = [];
    const seenUserIds = new Set<string>();

    for (const record of records) {
      const option = normalizeMgntUserOption(record);
      if (!option || seenUserIds.has(option.value)) {
        continue;
      }

      seenUserIds.add(option.value);
      options.push(option);

      if (options.length >= 50) {
        break;
      }
    }

    return options;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(clientFeedback('members'));
  }
}

export async function fetchMgntUserDetailsByUserIds(
  userIds: string[],
): Promise<MgntUserDetail[]> {
  const normalizedUserIds = Array.from(
    new Set(userIds.map((userId) => userId.trim()).filter(Boolean)),
  );

  if (normalizedUserIds.length === 0) {
    return [];
  }

  const client = getApiClient();
  const settledResults = await Promise.allSettled(
    normalizedUserIds.map(async (lookupUserId) => {
      // SDK pathParams type is generated as number, but this endpoint resolves string userIds as well.
      const response = await getMgntUserUserIdByUserId(client, {
        pathParams: {
          userId: lookupUserId as unknown as number,
        },
      });
      const root = toRecord(response);
      const result = toRecord(root?.result);
      const detailRecord = toRecord(result?.resultList);
      return detailRecord ? normalizeMgntUserDetail(detailRecord, lookupUserId) : null;
    }),
  );

  return settledResults.flatMap((result) => {
    if (result.status !== 'fulfilled' || !result.value) {
      return [];
    }
    return [result.value];
  });
}
