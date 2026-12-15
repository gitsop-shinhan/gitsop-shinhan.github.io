const normalizeId = (value?: string | null) => (value ?? '').trim().toLowerCase();

const parseReviewerIds = (reviewerIds?: string | null) => (
  (reviewerIds ?? '')
    .split(',')
    .map((id) => normalizeId(id))
    .filter(Boolean)
);

export const canCurrentUserApproveAllMembers = ({
  reviewerIds,
  currentUserCandidateIds,
}: {
  reviewerIds?: string | null;
  currentUserCandidateIds: string[];
}) => {
  const allowedIds = new Set(parseReviewerIds(reviewerIds));
  if (allowedIds.size === 0) {
    return false;
  }

  return currentUserCandidateIds.some((candidateId) => allowedIds.has(normalizeId(candidateId)));
};
