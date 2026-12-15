import type { ActivityListItem } from '@/lib/activity/review-threads';
import {
  resolveProfilesByUserIds,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';

export type ActivityResolvedUser = {
  userId: string;
  userNm?: string;
  userProfiles?: string;
};

const SYSTEM_USER_IDS = new Set(['system', 'service']);

const toText = (value?: string | number | null) => String(value ?? '').trim();

const resolveActivityUserId = (item: ActivityListItem) =>
  toText(item.comments?.userId) || toText(item.userId);

const resolveActivityUserName = (item: ActivityListItem) =>
  toText(item.comments?.userNm) || toText(item.userNm);

const resolveActivityProfileValue = (item: ActivityListItem) =>
  toText(item.comments?.userProfiles) || toText(item.userprofile);

export const collectActivityLookupUserIds = (activityList: ActivityListItem[]) => {
  const userIds = new Set<string>();

  activityList.forEach((item) => {
    const userId = resolveActivityUserId(item);
    if (!userId || SYSTEM_USER_IDS.has(userId.toLowerCase())) {
      return;
    }

    if (resolveActivityUserName(item) && resolveActivityProfileValue(item)) {
      return;
    }

    userIds.add(userId);
  });

  return [...userIds];
};

export const buildActivityResolvedUserMap = (
  userDetailsByLookup: Map<string, ResolvedProfileEntry>,
) => {
  const nextMap: Record<string, ActivityResolvedUser> = {};
  const visited = new Set<string>();

  userDetailsByLookup.forEach((entry) => {
    const canonicalKey = entry.userId?.trim() || entry.lookupKey;
    if (!canonicalKey || visited.has(canonicalKey)) {
      return;
    }
    visited.add(canonicalKey);

    const resolvedUser = {
      userId: entry.userId?.trim() || canonicalKey,
      userNm: entry.userNm === '-' ? undefined : entry.userNm,
      userProfiles: entry.profileValue,
    } satisfies ActivityResolvedUser;

    [entry.lookupKey, entry.userId, canonicalKey]
      .map((value) => toText(value))
      .filter(Boolean)
      .forEach((key) => {
        nextMap[key] = resolvedUser;
      });
  });

  return nextMap;
};

export const overlayActivityResolvedUsers = (
  activityList: ActivityListItem[],
  resolvedUserById: Record<string, ActivityResolvedUser>,
) => (
  activityList.map((item) => {
    const userId = resolveActivityUserId(item);
    if (!userId) {
      return item;
    }

    const resolvedUser = resolvedUserById[userId];
    if (!resolvedUser) {
      return item;
    }

    const nextUserName = resolvedUser.userNm || resolveActivityUserName(item) || undefined;
    const nextUserProfiles = resolvedUser.userProfiles || resolveActivityProfileValue(item) || undefined;
    const nextUserId = resolvedUser.userId || item.userId || undefined;
    const nextCommentUserId = resolvedUser.userId || item.comments?.userId || undefined;

    if (!nextUserName && !nextUserProfiles && !nextUserId && !nextCommentUserId) {
      return item;
    }

    return {
      ...item,
      userId: nextUserId,
      userNm: nextUserName ?? item.userNm,
      userprofile: nextUserProfiles ?? item.userprofile,
      comments: item.comments
        ? {
            ...item.comments,
            userId: nextCommentUserId,
            userNm: nextUserName ?? item.comments.userNm,
            userProfiles: nextUserProfiles ?? item.comments.userProfiles,
          }
        : item.comments,
    };
  })
);

export const enrichActivityListWithResolvedUsers = async (
  activityList: ActivityListItem[],
) => {
  const lookupUserIds = collectActivityLookupUserIds(activityList);
  if (lookupUserIds.length === 0) {
    return activityList;
  }

  try {
    const userDetails = await resolveProfilesByUserIds(lookupUserIds);
    return overlayActivityResolvedUsers(
      activityList,
      buildActivityResolvedUserMap(userDetails),
    );
  } catch {
    return activityList;
  }
};
