import type { MergeRequestRejectedApprovalEntry } from '@/components/merge-requests/mr-detail-screen/types';

type RejectedApprovalActor = {
  userId: string;
  userNm?: string;
};

type ResolveRejectedApprovalActorParams = {
  reviewerId?: string | null;
  reviewerNm?: string | null;
  rejectedApprovalEntries?: MergeRequestRejectedApprovalEntry[] | null;
};

const toTrimmedText = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

export const resolveRejectedApprovalActor = ({
  reviewerId,
  reviewerNm,
  rejectedApprovalEntries,
}: ResolveRejectedApprovalActorParams): RejectedApprovalActor | null => {
  const latestRejectedEntry = rejectedApprovalEntries?.find((entry) => Boolean(toTrimmedText(entry.userId)));
  const rejectedUserId = toTrimmedText(latestRejectedEntry?.userId);
  if (rejectedUserId) {
    return {
      userId: rejectedUserId,
      userNm: toTrimmedText(latestRejectedEntry?.userNm),
    };
  }

  const fallbackReviewerId = toTrimmedText(reviewerId);
  if (!fallbackReviewerId) {
    return null;
  }

  return {
    userId: fallbackReviewerId,
    userNm: toTrimmedText(reviewerNm),
  };
};
