export type SecurityPipelineTriggerPayload = {
  branch: string;
  deployCode: string;
  imageTag: string;
};

export const resolveSecurityPipelineTriggerEnvironment = (branch: string): 'dev' | 'prod' => {
  const normalizedBranch = branch.trim().toLowerCase();

  if (normalizedBranch === 'main' || normalizedBranch === 'test') {
    return 'prod';
  }

  return 'dev';
};

export const buildSecurityPipelineTriggerQuery = (
  payload: SecurityPipelineTriggerPayload,
) => ({
  branch: payload.branch,
  deployCode: payload.deployCode,
  imageTag: payload.imageTag,
  env: resolveSecurityPipelineTriggerEnvironment(payload.branch),
});
