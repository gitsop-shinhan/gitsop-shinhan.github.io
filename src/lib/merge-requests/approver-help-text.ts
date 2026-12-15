import type { MRCreateType } from '@/components/merge-requests/mr-create-screen/actions';

const DEFAULT_APPROVER_HELP_TEXT = '선택을 안하면, Git 프로젝트 모든 사용자가 승인을 할 수 있어요.';
const RELEASE_TRANSFER_APPROVER_HELP_TEXT = '선택을 안하면, Git 프로젝트 모든 PL/PM이 승인을 할 수 있어요.';

const normalizeBranchName = (targetBranch?: string) => targetBranch?.trim().toLowerCase();

export const isReleaseTransferMrCreateType = (mrCreateType?: MRCreateType) =>
  mrCreateType === 'releaseTransfer';

export const isReleaseTransferMrTargetBranch = (targetBranch?: string) => {
  const normalizedTargetBranch = normalizeBranchName(targetBranch);
  return normalizedTargetBranch === 'test' || normalizedTargetBranch === 'main';
};

export const getMrApproverHelpText = ({
  createType,
  targetBranch,
}: {
  createType?: MRCreateType;
  targetBranch?: string;
}) => {
  if (isReleaseTransferMrCreateType(createType) || isReleaseTransferMrTargetBranch(targetBranch)) {
    return RELEASE_TRANSFER_APPROVER_HELP_TEXT;
  }

  return DEFAULT_APPROVER_HELP_TEXT;
};
