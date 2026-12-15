'use client';

import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { getApiClient, getGitProjectsMergeReviews } from '@/services/apis';
import type { ActivityListItem } from '@/lib/activity/review-threads';
import {
  collectActivityLatestReviewTargets,
  overlayActivityLatestReviewComments,
  type ActivityLatestReviewItem,
} from '@/lib/activity/latest-review-comments';

export const useActivityListWithLatestReviewComments = (
  activityList: ActivityListItem[],
) => {
  const reviewRefreshTargets = useMemo(
    () => collectActivityLatestReviewTargets(activityList),
    [activityList],
  );

  const latestReviewQueries = useQueries({
    queries: reviewRefreshTargets.map((mrInfoSeq) => ({
      queryKey: ['activityLatestReviewComments', mrInfoSeq],
      enabled: Boolean(mrInfoSeq),
      staleTime: 0,
      gcTime: 0,
      queryFn: () => getGitProjectsMergeReviews(getApiClient(), {
        pathParams: {},
        query: {
          mrInfoSeq,
          page: '1',
          perPage: '9999',
        },
      }),
    })),
  });

  const latestReviewsByMrInfoSeq = useMemo(() => (
    reviewRefreshTargets.reduce<Record<string, ActivityLatestReviewItem[]>>((acc, mrInfoSeq, index) => {
      acc[mrInfoSeq] = (
        latestReviewQueries[index]?.data?.result?.mrReviews ?? []
      ) as ActivityLatestReviewItem[];
      return acc;
    }, {})
  ), [latestReviewQueries, reviewRefreshTargets]);

  return useMemo(
    () => overlayActivityLatestReviewComments(activityList, latestReviewsByMrInfoSeq),
    [activityList, latestReviewsByMrInfoSeq],
  );
};
