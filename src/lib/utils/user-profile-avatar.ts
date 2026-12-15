import { fetchMgntUserDetailsByUserIds } from '@/services/mgnt-user-api';
import {
  getApiClient,
  getMgntUserInfo,
} from '@/services/apis';
import {
  toRecord,
  toRecordArray,
  toText,
} from '@/lib/normalizers/primitive';

export const AVATAR_URL_CACHE_TTL_MS = 60_000;

type ResolvedProfileCacheEntry = {
  entry: ResolvedProfileEntry;
  expiresAt: number;
};

const resolvedProfileCacheByUserName = new Map<string, ResolvedProfileCacheEntry>();
const inflightProfileRequestsByUserName = new Map<string, Promise<ResolvedProfileEntry>>();

const INVALID_USER_NAMES = new Set(['-', 'unknown', 'n/a']);

export type ResolvedProfileEntry = {
  lookupKey: string;
  userId?: string;
  userNm: string;
  profileValue?: string;
  avatarUrl?: string;
};

export type ResolvedUserMapsById = {
  displayNameByUserId: Map<string, string>;
  avatarSrcByUserId: Map<string, string>;
  resolvedUserById: Map<string, { name: string; avatarSrc?: string }>;
};

const normalizeUserIdLookupKey = (value: string) => value.trim();
const normalizeUserNameLookupKey = (value: string) => value.trim().toLowerCase();

const shouldLookupUserNameProfile = (value: string) => {
  const normalized = value.trim();
  if (!normalized) return false;
  return !INVALID_USER_NAMES.has(normalizeUserNameLookupKey(normalized));
};

const buildDefaultResolvedProfileEntry = (
  lookupKey: string,
  userId?: string,
): ResolvedProfileEntry => ({
  lookupKey,
  userId: userId?.trim() || undefined,
  userNm: '-',
  profileValue: undefined,
  avatarUrl: undefined,
});

const createResolvedProfileCacheEntry = (
  entry: ResolvedProfileEntry,
  now = Date.now(),
): ResolvedProfileCacheEntry => ({
  entry,
  expiresAt: now + AVATAR_URL_CACHE_TTL_MS,
});

const getCachedResolvedProfileEntry = (
  key: string,
  now = Date.now(),
) => {
  const cached = resolvedProfileCacheByUserName.get(key);
  if (!cached) {
    return undefined;
  }

  if (cached.expiresAt > now) {
    return cached.entry;
  }

  resolvedProfileCacheByUserName.delete(key);
  return undefined;
};

const toResolvedProfileEntry = (
  lookupKey: string,
  source: {
    userId?: string;
    userNm?: string;
    profileValue?: string;
  },
): ResolvedProfileEntry => {
  const userId = source.userId?.trim();
  const userNm = source.userNm?.trim() || '-';
  const profileValue = source.profileValue?.trim() || undefined;

  return {
    lookupKey,
    userId: userId || undefined,
    userNm,
    profileValue,
    avatarUrl: resolveAvatarUrlFromProfileValue(profileValue),
  };
};

const extractFirstUserRecord = (source: unknown) => {
  const root = toRecord(source);
  const result = toRecord(root?.result);
  const resultList = result?.resultList;

  const list = toRecordArray(resultList);
  if (list.length > 0) {
    return toRecord(list[0]);
  }

  return toRecord(resultList);
};

export const resolveAvatarUrlFromProfileValue = (profileValue?: string | null) => {
  const normalized = profileValue?.trim();
  if (!normalized) {
    return undefined;
  }

  return normalized.startsWith('/assets/') ? normalized : undefined;
};

export async function resolveProfilesByUserIds(userIds: string[]): Promise<Map<string, ResolvedProfileEntry>> {
  const normalizedUserIds = Array.from(
    new Set(userIds.map(normalizeUserIdLookupKey).filter(Boolean)),
  );

  const resolvedProfilesByLookup = new Map<string, ResolvedProfileEntry>();
  normalizedUserIds.forEach((userId) => {
    resolvedProfilesByLookup.set(userId, buildDefaultResolvedProfileEntry(userId, userId));
  });

  if (normalizedUserIds.length === 0) {
    return resolvedProfilesByLookup;
  }

  try {
    const details = await fetchMgntUserDetailsByUserIds(normalizedUserIds);

    details.forEach((detail) => {
      const lookupUserId = normalizeUserIdLookupKey(detail.lookupUserId);
      const userId = normalizeUserIdLookupKey(detail.userId);
      const fallbackKey = lookupUserId || userId;

      if (!fallbackKey) {
        return;
      }

      const keys = new Set<string>([fallbackKey]);
      if (lookupUserId) {
        keys.add(lookupUserId);
      }
      if (userId) {
        keys.add(userId);
      }

      keys.forEach((key) => {
        resolvedProfilesByLookup.set(
          key,
          toResolvedProfileEntry(key, {
            userId: userId || lookupUserId,
            userNm: detail.userNm,
            profileValue: detail.userProfiles,
          }),
        );
      });
    });
  } catch {
    // Return default fallback entries only.
  }

  return resolvedProfilesByLookup;
}

export async function resolveProfilesByUserNames(
  userNames: string[],
  client = getApiClient(),
): Promise<Map<string, ResolvedProfileEntry>> {
  const now = Date.now();
  const normalizedNames = Array.from(
    new Set(userNames.map((name) => name.trim()).filter(Boolean)),
  );

  const resolvedProfilesByLookup = new Map<string, ResolvedProfileEntry>();

  const namesToFetch: string[] = [];

  normalizedNames.forEach((name) => {
    const lookupKey = normalizeUserNameLookupKey(name);
    resolvedProfilesByLookup.set(lookupKey, buildDefaultResolvedProfileEntry(lookupKey));

    if (!shouldLookupUserNameProfile(name)) {
      return;
    }

    const cached = getCachedResolvedProfileEntry(lookupKey, now);
    if (cached) {
      resolvedProfilesByLookup.set(lookupKey, cached);
      return;
    }

    namesToFetch.push(name);
  });

  if (namesToFetch.length === 0) {
    return resolvedProfilesByLookup;
  }

  const responses = await Promise.all(
    namesToFetch.map(async (userName) => {
      const lookupKey = normalizeUserNameLookupKey(userName);
      const cached = getCachedResolvedProfileEntry(lookupKey);
      if (cached) {
        return { lookupKey, entry: cached };
      }

      const inflight = inflightProfileRequestsByUserName.get(lookupKey);
      if (inflight) {
        return {
          lookupKey,
          entry: await inflight,
        };
      }

      const request = (async () => {
        try {
          const response = await getMgntUserInfo(client, {
            pathParams: {},
            query: { userNm: userName },
          });

          const record = extractFirstUserRecord(response);
          const entry = toResolvedProfileEntry(lookupKey, {
            userId: toText(record?.userId) || undefined,
            userNm: toText(record?.userNm) || undefined,
            profileValue: toText(record?.userProfiles) || undefined,
          });
          resolvedProfileCacheByUserName.set(lookupKey, createResolvedProfileCacheEntry(entry));
          return entry;
        } catch {
          const entry = buildDefaultResolvedProfileEntry(lookupKey);
          resolvedProfileCacheByUserName.set(lookupKey, createResolvedProfileCacheEntry(entry));
          return entry;
        } finally {
          inflightProfileRequestsByUserName.delete(lookupKey);
        }
      })();

      inflightProfileRequestsByUserName.set(lookupKey, request);

      return {
        lookupKey,
        entry: await request,
      };
    }),
  );

  responses.forEach(({ lookupKey, entry }) => {
    resolvedProfilesByLookup.set(lookupKey, entry);
  });

  return resolvedProfilesByLookup;
}

export const getAvatarUrlByUserNameFromResolvedProfiles = (
  resolvedProfilesByLookup: Map<string, ResolvedProfileEntry>,
  userName?: string | null,
) => {
  const normalized = userName?.trim();
  if (!normalized) {
    return undefined;
  }

  return resolvedProfilesByLookup.get(normalizeUserNameLookupKey(normalized))?.avatarUrl;
};

export const buildResolvedUserMapsById = (
  resolvedProfilesByLookup: Map<string, ResolvedProfileEntry>,
): ResolvedUserMapsById => {
  const displayNameByUserId = new Map<string, string>();
  const avatarSrcByUserId = new Map<string, string>();
  const resolvedUserById = new Map<string, { name: string; avatarSrc?: string }>();
  const visited = new Set<string>();

  resolvedProfilesByLookup.forEach((entry) => {
    const canonicalUserId = entry.userId?.trim() || entry.lookupKey;

    if (!canonicalUserId || visited.has(canonicalUserId)) {
      return;
    }
    visited.add(canonicalUserId);

    const userName = entry.userNm.trim();
    const hasDisplayName = userName.length > 0 && userName !== '-';

    const keys = new Set<string>([canonicalUserId]);
    if (entry.lookupKey) {
      keys.add(entry.lookupKey);
    }
    if (entry.userId?.trim()) {
      keys.add(entry.userId.trim());
    }

    keys.forEach((key) => {
      if (hasDisplayName) {
        displayNameByUserId.set(key, userName);
      }

      if (entry.avatarUrl) {
        avatarSrcByUserId.set(key, entry.avatarUrl);
      }

      if (hasDisplayName || entry.avatarUrl) {
        resolvedUserById.set(key, {
          name: hasDisplayName ? userName : key,
          ...(entry.avatarUrl ? { avatarSrc: entry.avatarUrl } : {}),
        });
      }
    });
  });

  return {
    displayNameByUserId,
    avatarSrcByUserId,
    resolvedUserById,
  };
};
