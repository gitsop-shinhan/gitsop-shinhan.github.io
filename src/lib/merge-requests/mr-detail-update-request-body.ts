import type { UpdateGitProjectsProjectIdMergeRequestsRequestBody } from '@gitsop/api-sdk';

type UpdateMrPluginsInfo = Record<string, unknown>;
type UpdateMrPmsInfo = {
  issuId?: string;
  milestone?: string;
  pmsId?: number;
  pmsCode?: string;
  taskId?: number;
  milestoneId?: number;
};

export type BuildMrDetailUpdateRequestBodyInput = {
  mrInfoSeq: number;
  description: string;
  issueId?: string;
  milestoneId?: string;
  pmsInfo?: UpdateMrPmsInfo;
  deleteSourceBranchAfterMerge: boolean;
  pluginsInfo: UpdateMrPluginsInfo;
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

const toPmsInfo = (pmsInfo?: UpdateMrPmsInfo, issueId?: string, milestoneId?: string) => {
  const issuId = toTrimmedText(issueId ?? pmsInfo?.issuId);
  const milestone = toTrimmedText(milestoneId ?? pmsInfo?.milestone);
  const pmsCode = toTrimmedText(pmsInfo?.pmsCode);
  const pmsId = toPositiveInteger(pmsInfo?.pmsId);
  const taskId = toPositiveInteger(pmsInfo?.taskId);
  const resolvedMilestoneId = toPositiveInteger(pmsInfo?.milestoneId);

  return {
    ...(issuId ? { issuId } : {}),
    ...(milestone ? { milestone } : {}),
    ...(pmsId ? { pmsId } : {}),
    ...(pmsCode ? { pmsCode } : {}),
    ...(taskId ? { taskId } : {}),
    ...(resolvedMilestoneId ? { milestoneId: resolvedMilestoneId } : {}),
  };
};

export const buildMrDetailUpdateRequestBody = ({
  mrInfoSeq,
  description,
  issueId,
  milestoneId,
  pmsInfo,
  deleteSourceBranchAfterMerge,
  pluginsInfo,
}: BuildMrDetailUpdateRequestBodyInput) => ({
  mrInfoSeq,
  mrDesc: description,
  delYn: deleteSourceBranchAfterMerge ? 'Y' : 'N',
  pmsInfo: toPmsInfo(pmsInfo, issueId, milestoneId),
  pluginsInfo,
}) satisfies Omit<UpdateGitProjectsProjectIdMergeRequestsRequestBody, 'pluginsInfo'> & {
  pluginsInfo: UpdateMrPluginsInfo;
};
