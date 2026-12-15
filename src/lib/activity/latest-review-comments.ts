import { normalizeActivityToken, resolveActivityEventCode } from '@/lib/activity/feed';
import type { ActivityListItem } from '@/lib/activity/review-threads';

export type ActivityLatestReviewItem = {
  id?: number;
  parentId?: number;
  mrInfoSeq?: string;
  userId?: string;
  userNm?: string;
  userProfiles?: string;
  status?: string;
  createAt?: string;
  updateAt?: string;
  reviewText?: {
    type?: string;
    comment?: string;
    position?: unknown;
  };
};

const toText = (value?: string | number | null) => String(value ?? '').trim();

const toPositiveInteger = (value: unknown): number | undefined => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const resolveActivityCommentEventCode = (item: ActivityListItem) => normalizeActivityToken(
  resolveActivityEventCode({
    actor: item.actor,
    object: item.object,
    action: item.action,
    fallbackType: toText(item.comments?.reviewText?.type) || undefined,
  }),
);

const isRefreshableReviewCommentActivity = (item: ActivityListItem) => {
  const mrInfoSeq = toText(item.comments?.mrInfoSeq) || toText(item.mrInfoSeq);
  const reviewId = toPositiveInteger(item.comments?.id);
  if (!mrInfoSeq || !reviewId) {
    return false;
  }

  return resolveActivityCommentEventCode(item).includes('COMMENT');
};

export const collectActivityLatestReviewTargets = (activityList: ActivityListItem[]) => {
  const targets = new Set<string>();

  activityList.forEach((item) => {
    if (!isRefreshableReviewCommentActivity(item)) {
      return;
    }

    const mrInfoSeq = toText(item.comments?.mrInfoSeq) || toText(item.mrInfoSeq);
    if (mrInfoSeq) {
      targets.add(mrInfoSeq);
    }
  });

  return [...targets];
};

export const overlayActivityLatestReviewComments = (
  activityList: ActivityListItem[],
  latestReviewsByMrInfoSeq: Record<string, ActivityLatestReviewItem[]>,
) => (
  activityList.map((item) => {
    if (!isRefreshableReviewCommentActivity(item)) {
      return item;
    }

    const mrInfoSeq = toText(item.comments?.mrInfoSeq) || toText(item.mrInfoSeq);
    const reviewId = toPositiveInteger(item.comments?.id);
    if (!mrInfoSeq || !reviewId) {
      return item;
    }

    const latestReview = (latestReviewsByMrInfoSeq[mrInfoSeq] ?? []).find(
      (review) => toPositiveInteger(review.id) === reviewId,
    );
    if (!latestReview) {
      return item;
    }

    const hasLatestComment =
      latestReview.reviewText
      && Object.prototype.hasOwnProperty.call(latestReview.reviewText, 'comment');
    const hasLatestPosition =
      latestReview.reviewText
      && Object.prototype.hasOwnProperty.call(latestReview.reviewText, 'position');
    const nextComment = hasLatestComment
      ? (latestReview.reviewText?.comment ?? '')
      : item.comments?.reviewText?.comment;

    return {
      ...item,
      comments: {
        ...item.comments,
        status: latestReview.status ?? item.comments?.status,
        createAt: latestReview.createAt ?? item.comments?.createAt,
        updateAt: latestReview.updateAt ?? item.comments?.updateAt,
        userId: latestReview.userId ?? item.comments?.userId,
        userNm: latestReview.userNm ?? item.comments?.userNm,
        userProfiles: latestReview.userProfiles ?? item.comments?.userProfiles,
        reviewText: {
          ...item.comments?.reviewText,
          comment: nextComment,
          position: hasLatestPosition
            ? latestReview.reviewText?.position
            : item.comments?.reviewText?.position,
        },
      },
    };
  })
);
