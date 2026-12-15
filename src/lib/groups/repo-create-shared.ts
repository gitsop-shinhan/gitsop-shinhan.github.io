import { normalizePipelineDeployEnvValue } from '@/lib/utils/pipeline-code-dept';

export const JENKINS_CICD_TOOL_CODE = 'CT0010';
export const GITLAB_RUNNER_CICD_TOOL_CODE = 'CT0030';
export const MAX_JENKINS_JOBS = 3;

export const hasTextValue = (value?: string | null): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

export const isContainerDeployEnv = (value?: string) => {
  return normalizePipelineDeployEnvValue(value) === 'container';
};
