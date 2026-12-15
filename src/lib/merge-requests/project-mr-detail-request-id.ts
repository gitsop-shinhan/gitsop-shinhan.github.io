type ResolveProjectMrDetailRequestIdInput = {
  requestId?: number;
  mergeRequestIid?: string;
};

export const resolveProjectMrDetailRequestId = ({
  requestId,
}: ResolveProjectMrDetailRequestIdInput) => {
  const parsedRequestId = Number(requestId);
  if (Number.isFinite(parsedRequestId) && parsedRequestId > 0) {
    return Math.floor(parsedRequestId);
  }

  return 0;
};
