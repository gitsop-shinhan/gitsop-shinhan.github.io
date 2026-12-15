export const normalizeCicdToolName = (cicdToolName?: string) => {
  if (typeof cicdToolName !== 'string') {
    return undefined;
  }

  const normalized = cicdToolName.trim().toLowerCase();
  return normalized || undefined;
};

export const isJenkinsCicdToolName = (cicdToolName?: string) => {
  return normalizeCicdToolName(cicdToolName) === 'jenkins';
};

export const supportsPipelineActionsForCicdTool = (cicdToolName?: string) => {
  return !isJenkinsCicdToolName(cicdToolName);
};
