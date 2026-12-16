import type { MRCreateType } from '@/components/merge-requests/mr-create-screen/actions';

const normalizeBranchName = (targetBranch?: string) => targetBranch?.trim().toLowerCase();

export const isReleaseTransferMrCreateType = (mrCreateType?: MRCreateType) =>
  mrCreateType === 'releaseTransfer';

export const isReleaseTransferMrTargetBranch = (targetBranch?: string) => {
  const normalizedTargetBranch = normalizeBranchName(targetBranch);
  return normalizedTargetBranch === 'test' || normalizedTargetBranch === 'main';
};

export const getMrApproverHelpKey = ({
  createType,
  targetBranch,
}: {
  createType?: MRCreateType;
  targetBranch?: string;
}) => {
  if (isReleaseTransferMrCreateType(createType) || isReleaseTransferMrTargetBranch(targetBranch)) {
    return 'releaseApproverHelp';
  }

  return 'approverHelp';
};
