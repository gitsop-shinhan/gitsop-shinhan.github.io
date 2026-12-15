type JenkinsPipelineNameSource = {
  jobName?: unknown;
  pipelineNm?: unknown;
  projectNm?: unknown;
};

type ResolveJenkinsPipelineIdentityOptions = {
  fallbackPipelineName?: string;
  pipelineIndex: number;
  pipelineCount: number;
};

export const resolveJenkinsPipelineDisplayName = (
  pipeline: JenkinsPipelineNameSource,
  fallbackPipelineName?: string,
) => {
  return toText(
    pipeline.jobName
    ?? pipeline.pipelineNm
    ?? fallbackPipelineName
    ?? pipeline.projectNm,
  );
};

export const resolveJenkinsPipelineIdentityName = (
  pipeline: JenkinsPipelineNameSource,
  options: ResolveJenkinsPipelineIdentityOptions,
) => {
  const directPipelineName = toText(
    pipeline.jobName
    ?? pipeline.pipelineNm,
  );

  if (directPipelineName) {
    return directPipelineName;
  }

  if (options.pipelineCount <= 1) {
    return toText(options.fallbackPipelineName ?? pipeline.projectNm) ?? `job-${options.pipelineIndex + 1}`;
  }

  return `job-${options.pipelineIndex + 1}`;
};

function toText(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed || undefined;
}
