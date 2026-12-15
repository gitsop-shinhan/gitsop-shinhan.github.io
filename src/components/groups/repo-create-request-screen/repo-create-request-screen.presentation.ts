import { normalizePipelineDeployEnvValue } from '../../../lib/utils/pipeline-code-dept';
import type { RepoCreateRequestFormValues } from './types';

const hasTextValue = (value?: string) => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isContainerDeployEnv = (value?: string) => {
  return normalizePipelineDeployEnvValue(value) === 'container';
};

export const isRepoCreateProjectSettingsReady = (input: {
  values: Partial<RepoCreateRequestFormValues>;
  pipelineEnabled: boolean;
}) => {
  const { values, pipelineEnabled } = input;

  if (
    !hasTextValue(values.language)
    || !hasTextValue(values.languageVersion)
    || !hasTextValue(values.framework)
    || !hasTextValue(values.etc)
  ) {
    return false;
  }

  if (!pipelineEnabled) {
    return true;
  }

  if (!hasTextValue(values.deployEnv)) {
    return false;
  }

  return isContainerDeployEnv(values.deployEnv)
    ? hasTextValue(values.repository) && hasTextValue(values.deployCluster)
    : hasTextValue(values.targetDir) && hasTextValue(values.deployCluster);
};
