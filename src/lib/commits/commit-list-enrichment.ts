type PipelineStatus =
  | 'passed'
  | 'failed'
  | 'running'
  | 'canceled'
  | 'pending'
  | 'manual'
  | 'no_pipeline';

export type RepositoryTag = {
  name?: string;
  commit?: {
    id?: string;
    short_id?: string;
  };
};

export type BuildPipelineInfo = {
  pipelineNm?: string;
  cicdToolNm?: string;
};

export type BuildPipelineBuild = {
  actions?: Array<{
    parameters?: Array<{
      name?: string;
      value?: string;
    }>;
  }>;
  timestamp?: string;
  startTime?: string;
  startedAt?: string;
  result?: string;
  inProgress?: boolean;
  id?: string | number;
};

export type BuildPipelineItem = {
  id?: number | string;
  sha?: string;
  ref?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  started_at?: string;
  pipelineNm?: string;
  jobName?: string;
  projectNm?: string;
  builds?: BuildPipelineBuild[];
};

type PipelineCandidate = {
  iid: string;
  commitSha: string;
  refName?: string;
  status: PipelineStatus;
  startedAt?: string;
  createdAt?: string;
  originalOrder: number;
};

const JENKINS_PIPELINE_ROUTE_PREFIX = 'jenkins';
const ROUTE_SEPARATOR = '::';

const toText = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed || undefined;
};

const toIsoDateText = (value: unknown): string | undefined => {
  if (value instanceof Date) {
    const timestamp = value.getTime();
    if (!Number.isNaN(timestamp)) {
      return value.toISOString();
    }
    return undefined;
  }

  if (typeof value === 'number' && Number.isFinite(value) && Math.abs(value) >= 1_000_000_000) {
    const timestamp = Math.abs(value) < 1_000_000_000_000
      ? value * 1000
      : value;
    const parsedFromNumber = new Date(timestamp);
    if (!Number.isNaN(parsedFromNumber.getTime())) {
      return parsedFromNumber.toISOString();
    }
  }

  if (typeof value !== 'string') return undefined;
  const text = toText(value);
  if (!text) return undefined;
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }
  return parsed.toISOString();
};

const toLower = (value?: string) => (value || '').toLowerCase();

const isJenkinsCicdToolName = (cicdToolName?: string) => {
  return typeof cicdToolName === 'string' && cicdToolName.trim().toLowerCase() === 'jenkins';
};

const encodeJenkinsPipelineRouteId = (
  pipelineName: string,
  buildId: string | number,
): string => {
  const normalizedPipelineName = pipelineName.trim();
  const normalizedBuildId = String(buildId ?? '').trim();
  if (!normalizedPipelineName || !normalizedBuildId) {
    return '';
  }

  return [
    JENKINS_PIPELINE_ROUTE_PREFIX,
    encodeURIComponent(normalizedPipelineName),
    encodeURIComponent(normalizedBuildId),
  ].join(ROUTE_SEPARATOR);
};

const resolveJenkinsPipelineIdentityName = (
  pipeline: Pick<BuildPipelineItem, 'jobName' | 'pipelineNm' | 'projectNm'>,
  {
    fallbackPipelineName,
    pipelineIndex,
    pipelineCount,
  }: {
    fallbackPipelineName?: string;
    pipelineIndex: number;
    pipelineCount: number;
  },
) => {
  const directPipelineName = toText(
    pipeline.jobName
    ?? pipeline.pipelineNm,
  );

  if (directPipelineName) {
    return directPipelineName;
  }

  if (pipelineCount <= 1) {
    return toText(fallbackPipelineName ?? pipeline.projectNm) ?? `job-${pipelineIndex + 1}`;
  }

  return `job-${pipelineIndex + 1}`;
};

export const isCommitMatch = (targetCommitId: string, candidate?: string) => {
  if (!candidate) return false;
  const a = toLower(targetCommitId);
  const b = toLower(candidate);
  return a === b || a.startsWith(b) || b.startsWith(a);
};

const toPipelineStatus = (rawStatus?: string, inProgress?: boolean): PipelineStatus => {
  if (typeof inProgress === 'boolean' && inProgress) {
    return 'running';
  }

  const normalized = rawStatus?.trim().toLowerCase();
  if (
    normalized === 'success'
    || normalized === 'passed'
    || normalized === 'succeeded'
    || normalized === 'ok'
  ) return 'passed';
  if (
    normalized === 'failed'
    || normalized === 'failure'
    || normalized === 'error'
  ) return 'failed';
  if (
    normalized === 'running'
    || normalized === 'in_progress'
    || normalized === 'inprogress'
    || normalized === 'progress'
  ) return 'running';
  if (
    normalized === 'canceled'
    || normalized === 'cancelled'
    || normalized === 'aborted'
  ) return 'canceled';
  if (
    normalized === 'created'
    || normalized === 'waiting'
    || normalized === 'queued'
  ) return 'pending';
  if (normalized === 'manual') return 'manual';
  if (normalized === 'no_pipeline') return 'no_pipeline';
  return 'pending';
};

const toJenkinsBuildParameterValue = (
  build: BuildPipelineBuild,
  candidateKeys: string[],
) => {
  const normalizedCandidateKeys = candidateKeys.map((key) => key.trim().toLowerCase());
  const actions = Array.isArray(build.actions) ? build.actions : [];

  for (const action of actions) {
    const parameters = Array.isArray(action.parameters) ? action.parameters : [];
    for (const parameter of parameters) {
      const name = toText(parameter.name)?.toLowerCase();
      if (!name || !normalizedCandidateKeys.includes(name)) {
        continue;
      }

      const value = toText(parameter.value);
      if (value) {
        return value;
      }
    }
  }

  return undefined;
};

const resolveJenkinsBuildRefName = (
  pipeline: BuildPipelineItem,
  build: BuildPipelineBuild,
) => {
  return (
    toJenkinsBuildParameterValue(build, [
      'targetBranch',
      'branch',
      'ref',
      'sourceBranch',
      'source_branch',
      'gitBranch',
      'git_branch',
    ])
    ?? toText(pipeline.ref)
    ?? '-'
  );
};

const resolveJenkinsBuildCommitSha = (
  pipeline: BuildPipelineItem,
  build: BuildPipelineBuild,
) => {
  return (
    toJenkinsBuildParameterValue(build, [
      'sha',
      'commit',
      'commitSha',
      'commit_sha',
      'revision',
      'rev',
    ])
    ?? toText(pipeline.sha)
    ?? '-'
  );
};

const mapPipelineCandidates = ({
  pipelines,
  fallbackPipelineName,
  cicdToolName,
}: {
  pipelines: BuildPipelineItem[];
  fallbackPipelineName?: string;
  cicdToolName?: string;
}): PipelineCandidate[] => {
  if (isJenkinsCicdToolName(cicdToolName)) {
    const pipelineCount = pipelines.length;
    const items: PipelineCandidate[] = [];

    pipelines.forEach((pipeline, pipelineIndex) => {
      const routePipelineName = resolveJenkinsPipelineIdentityName(pipeline, {
        fallbackPipelineName,
        pipelineIndex,
        pipelineCount,
      });
      const builds = Array.isArray(pipeline.builds) && pipeline.builds.length > 0
        ? pipeline.builds
        : [{
          id: pipeline.id,
          timestamp: pipeline.started_at ?? pipeline.created_at,
          result: pipeline.status,
          inProgress: pipeline.status === 'running',
        } satisfies BuildPipelineBuild];

      builds.forEach((build, buildIndex) => {
        const buildId = toText(build.id) ?? String(build.id ?? `${pipelineIndex + 1}-${buildIndex + 1}`);
        items.push({
          iid: encodeJenkinsPipelineRouteId(routePipelineName, buildId),
          commitSha: resolveJenkinsBuildCommitSha(pipeline, build),
          refName: resolveJenkinsBuildRefName(pipeline, build),
          status: toPipelineStatus(build.result ?? pipeline.status, build.inProgress),
          startedAt: toIsoDateText(
            build.timestamp
            ?? build.startTime
            ?? build.startedAt
            ?? pipeline.started_at
            ?? pipeline.created_at,
          ),
          createdAt: toIsoDateText(
            build.timestamp
            ?? build.startTime
            ?? build.startedAt
            ?? pipeline.created_at
            ?? pipeline.updated_at,
          ),
          originalOrder: items.length,
        });
      });
    });

    return items;
  }

  return pipelines.map((pipeline, index) => ({
    iid: String(pipeline.id ?? `pipeline-${index + 1}`),
    commitSha: toText(pipeline.sha) ?? '-',
    refName: toText(pipeline.ref) ?? '-',
    status: toPipelineStatus(pipeline.status),
    startedAt: toIsoDateText(pipeline.started_at),
    createdAt: toIsoDateText(pipeline.created_at ?? pipeline.started_at ?? pipeline.updated_at),
    originalOrder: index,
  }));
};

const sortPipelineCandidates = (candidates: PipelineCandidate[]) => {
  return [...candidates].sort((left, right) => {
    const leftStartedAt = left.startedAt ? new Date(left.startedAt).getTime() : Number.NEGATIVE_INFINITY;
    const rightStartedAt = right.startedAt ? new Date(right.startedAt).getTime() : Number.NEGATIVE_INFINITY;
    const normalizedLeftStartedAt = Number.isFinite(leftStartedAt) ? leftStartedAt : Number.NEGATIVE_INFINITY;
    const normalizedRightStartedAt = Number.isFinite(rightStartedAt) ? rightStartedAt : Number.NEGATIVE_INFINITY;
    if (normalizedLeftStartedAt !== normalizedRightStartedAt) {
      return normalizedRightStartedAt - normalizedLeftStartedAt;
    }

    const leftCreatedAt = left.createdAt ? new Date(left.createdAt).getTime() : Number.NEGATIVE_INFINITY;
    const rightCreatedAt = right.createdAt ? new Date(right.createdAt).getTime() : Number.NEGATIVE_INFINITY;
    const normalizedLeftCreatedAt = Number.isFinite(leftCreatedAt) ? leftCreatedAt : Number.NEGATIVE_INFINITY;
    const normalizedRightCreatedAt = Number.isFinite(rightCreatedAt) ? rightCreatedAt : Number.NEGATIVE_INFINITY;
    if (normalizedLeftCreatedAt !== normalizedRightCreatedAt) {
      return normalizedRightCreatedAt - normalizedLeftCreatedAt;
    }

    return left.originalOrder - right.originalOrder;
  });
};

export const getMatchedTagNames = (
  tags: RepositoryTag[],
  commitId: string,
) => {
  return Array.from(
    new Set(
      tags
        .filter((tag) => isCommitMatch(commitId, tag.commit?.id || tag.commit?.short_id))
        .map((tag) => tag.name?.trim())
        .filter((name): name is string => Boolean(name))
    ),
  );
};

export const selectRepresentativePipelineStatus = ({
  pipelines,
  infos,
  commitId,
  selectedBranch,
}: {
  pipelines: BuildPipelineItem[];
  infos?: BuildPipelineInfo[];
  commitId: string;
  selectedBranch?: string;
}) => {
  const primaryInfo = Array.isArray(infos) ? infos[0] : undefined;
  const candidates = mapPipelineCandidates({
    pipelines,
    fallbackPipelineName: primaryInfo?.pipelineNm,
    cicdToolName: primaryInfo?.cicdToolNm,
  }).filter((candidate) => isCommitMatch(commitId, candidate.commitSha));

  if (candidates.length === 0) {
    return undefined;
  }

  const normalizedSelectedBranch = selectedBranch?.trim().toLowerCase();
  const sameBranchCandidates = normalizedSelectedBranch
    ? candidates.filter((candidate) => candidate.refName?.trim().toLowerCase() === normalizedSelectedBranch)
    : [];
  const preferredCandidates = sameBranchCandidates.length > 0 ? sameBranchCandidates : candidates;

  return sortPipelineCandidates(preferredCandidates)[0]?.status;
};
