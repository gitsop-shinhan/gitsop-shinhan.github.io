import type {
  SecuritiesScreenData,
  SecurityPipelineRunPayload,
} from './types';

const getDefaultRunPipelineImageTag = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}${month}${day}`;
};

export const resolveRunPipelineFormValues = (
  data: Pick<SecuritiesScreenData, 'branchOptions' | 'selectedBranch' | 'runSecurityPipelineInitialValues'>,
): SecurityPipelineRunPayload => ({
  branch: data.runSecurityPipelineInitialValues?.branch ?? data.selectedBranch ?? data.branchOptions[0] ?? '',
  imageTag: data.runSecurityPipelineInitialValues?.imageTag ?? getDefaultRunPipelineImageTag(),
  deployCode: data.runSecurityPipelineInitialValues?.deployCode ?? '',
});
