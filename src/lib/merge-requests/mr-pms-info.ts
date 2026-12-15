export type MergeRequestPmsInfo = {
  issuId?: string;
  milestone?: string;
  pmsId?: number;
  pmsCode?: string;
  taskId?: number;
  milestoneId?: number;
};

const toTrimmedText = (value: unknown) => {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.floor(parsed);
};

export const buildMergeRequestPmsInfo = (input: MergeRequestPmsInfo) => {
  const issuId = toTrimmedText(input.issuId);
  const milestone = toTrimmedText(input.milestone);
  const pmsCode = toTrimmedText(input.pmsCode);
  const pmsId = toPositiveInteger(input.pmsId);
  const taskId = toPositiveInteger(input.taskId);
  const milestoneId = toPositiveInteger(input.milestoneId);

  return {
    ...(issuId ? { issuId } : {}),
    ...(milestone ? { milestone } : {}),
    ...(pmsId ? { pmsId } : {}),
    ...(pmsCode ? { pmsCode } : {}),
    ...(taskId ? { taskId } : {}),
    ...(milestoneId ? { milestoneId } : {}),
  } satisfies MergeRequestPmsInfo;
};

export const mergeMergeRequestPmsInfo = (
  current?: MergeRequestPmsInfo,
  next?: MergeRequestPmsInfo,
) => buildMergeRequestPmsInfo({
  ...current,
  ...next,
});

export const resolveProjectMrPmsInfo = (
  current?: MergeRequestPmsInfo,
  next?: MergeRequestPmsInfo,
) => {
  const resolved = mergeMergeRequestPmsInfo(current, next);
  return Object.keys(resolved).length > 0 ? resolved : undefined;
};

export const resolveMergeRequestPmsLinkContext = (input?: MergeRequestPmsInfo) => ({
  pmsId: toPositiveInteger(input?.pmsId),
  taskId: toPositiveInteger(input?.taskId),
  milestoneId: toPositiveInteger(input?.milestoneId),
});
