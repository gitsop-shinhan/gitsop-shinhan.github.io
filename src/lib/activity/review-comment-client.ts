import { currentUser } from '@/demo/team';
import type { ReviewPosition } from '@/types/review';
import { getCurrentUserIdentityFromAuthUser, type CurrentUserIdentity } from '@/lib/auth/user-identity';
import { getApiClient, postGitProjectsMergeReview } from '@/services/apis';

export type MergeReviewCommentPayload = {
  mrInfoSeq: number;
  text: string;
  threadId?: number | null;
  parentId?: number | null;
  position?: ReviewPosition;
  getCurrentUserIdentity?: () => CurrentUserIdentity | null;
};

const assertClientRuntime = () => {
  if (typeof window === 'undefined') {
    throw new Error('Review comment actions must run on the client runtime.');
  }
};

export const getStoredCurrentUserIdentity = (): CurrentUserIdentity | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  return getCurrentUserIdentityFromAuthUser(currentUser);
};

export const addMergeReviewComment = async ({
  mrInfoSeq,
  text,
  threadId,
  parentId: explicitParentId,
  position,
  getCurrentUserIdentity,
}: MergeReviewCommentPayload) => {
  assertClientRuntime();

  const numericMrInfoSeq = Number(mrInfoSeq);
  if (!Number.isFinite(numericMrInfoSeq) || numericMrInfoSeq <= 0) {
    throw new Error('Invalid mrInfoSeq');
  }

  const comment = text.trim();
  if (!comment) {
    throw new Error('Invalid review comment payload');
  }

  const currentUser = getCurrentUserIdentity?.() ?? getStoredCurrentUserIdentity();
  if (!currentUser?.userId) {
    throw new Error('Current user is not available');
  }

  const parentId =
    typeof explicitParentId === 'number' && explicitParentId > 0
      ? String(explicitParentId)
      : typeof threadId === 'number' && threadId > 0
      ? String(threadId)
      : '0';
  const reviewType = position ? '인라인댓글' : '단순리뷰';

  const reviewText = position
    ? {
        type: reviewType,
        comment,
        position,
      }
    : {
        type: reviewType,
        comment,
      };

  const client = getApiClient();
  await postGitProjectsMergeReview(client, {
    pathParams: {},
    body: {
      mrInfoSeq: String(numericMrInfoSeq),
      parentId,
      userId: currentUser.userId,
      userNm: currentUser.userNm || currentUser.userId,
      reviewText: reviewText as { type?: string; comment?: string },
    },
  });
};
