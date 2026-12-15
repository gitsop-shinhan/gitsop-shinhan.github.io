'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { ActivityListItem } from '@/lib/activity/review-threads';
import { resolveProfilesByUserIds } from '@/lib/utils/user-profile-avatar';
import {
  buildActivityResolvedUserMap,
  collectActivityLookupUserIds,
  overlayActivityResolvedUsers,
} from './user-enrichment';

export const useActivityListWithResolvedUsers = (
  activityList: ActivityListItem[],
) => {
  const lookupUserIds = useMemo(
    () => collectActivityLookupUserIds(activityList),
    [activityList],
  );

  const userDetailsQuery = useQuery({
    queryKey: ['activityResolvedUsers', lookupUserIds],
    enabled: lookupUserIds.length > 0,
    staleTime: 0,
    gcTime: 0,
    queryFn: () => resolveProfilesByUserIds(lookupUserIds),
  });

  const resolvedUserById = useMemo(
    () => buildActivityResolvedUserMap(userDetailsQuery.data ?? new Map()),
    [userDetailsQuery.data],
  );

  const isLoading = lookupUserIds.length > 0 && userDetailsQuery.isLoading;

  const resolvedActivityList = useMemo(() => {
    return overlayActivityResolvedUsers(activityList, resolvedUserById);
  }, [activityList, resolvedUserById]);

  return {
    activityList: resolvedActivityList,
    isLoading,
  };
};
