import { automatedReviewMinutes, commitPushMinutes, reviewRuns, storiesFor, storyCommitId, storyCommits, type ReviewStory } from './review-stories.ts';
import { date, type Query } from './common.ts';
import { frontendBranches, frontendId } from './frontend-repository.ts';
import { branches, repositories, servers } from './repositories.ts';
import { currentUser, members } from './team.ts';

export const stages = ['Build', 'Test', 'Review', 'Deploy'].map((name, i) => ({
  id: String(i + 1), name, stage: name, status: 'success', duration: 50, durationMillis: 50000,
  startTimeMillis: Date.parse(date(0, 10 - i)), created_at: date(0, 10 - i),
  started_at: date(0, 10 - i), finished_at: date(0, 9 - i),
}));
export const jobIdFor = (pipelineId: string | number, stageId: string) => String(pipelineId) + stageId;

type Repository = typeof repositories[number];

function earlierBuildStatus(
  story: ReviewStory, index: number, count: number,
): 'success' | 'failed' | 'pending' | 'running' {
  if (count < 2) return 'success';
  const failed = story.id % count;
  if (index === failed) return 'failed';

  // Space out active builds without replacing the failed run or changing the MR head.
  const slot = index < failed ? index : index - 1;
  if (slot === Math.floor((count - 1) / 4)) {
    return count >= 5 || story.pipeline === 'running' || story.id % 2 === 0 ? 'pending' : 'running';
  }
  if (count >= 5 && slot === Math.floor((count - 1) * 2 / 3)) return 'running';
  return 'success';
}

// Only the seeded runs are stable. Resolve timestamps and filters for each request.
const runsByRepository = new WeakMap<Repository, ReturnType<typeof buildPipelineRuns>>();

export function pipelineRuns(repo: Repository) {
  let runs = runsByRepository.get(repo);
  if (!runs) {
    runs = buildPipelineRuns(repo);
    runsByRepository.set(repo, runs);
  }
  return runs;
}

function buildPipelineRuns(repo: Repository) {
  const refs = repo.id === frontendId ? frontendBranches : branches;
  const reviews = storiesFor(repo).filter(story => story.pipeline);
  return [
    ...refs.slice(0, 2).map((branch, i) => ({
      ref: branch.name, sha: branch.commit.id, status: 'success' as const, started: i * 1440 + 10,
    })),
    ...reviews.flatMap(story => reviewRuns(story).map(attempt => ({
      ...attempt, ref: story.branch, sha: storyCommitId(story), author: members[story.author].name,
    }))),
    ...refs.slice(2 + reviews.length).map((branch, i) => ({
      ref: branch.name, sha: branch.commit.id, status: 'success' as const, started: (i + 2) * 1440,
    })),
    // Append older builds so existing pipeline links and retry IDs stay stable.
    ...reviews.flatMap(story => storyCommits(story).slice(1).map((commit, index, earlier) => ({
      ref: story.branch, sha: commit.id, author: commit.author_name,
      status: earlierBuildStatus(story, index, earlier.length),
      started: commitPushMinutes(story, index + 1) - 1,
    }))),
  ].map((run, i) => ({ ...run, id: 301 - i }));
}

// The security API uses localized keys, while activity and detail rows use display labels.
const scanLevels = [
  ['critical', '치명적', 'Critical', 'Access control'],
  ['veryHigh', '매우 위험', 'Very high', 'Workspace isolation'],
  ['high', '위험', 'High', 'Data exposure'],
  ['medium', '중간', 'Medium', 'Input validation'],
  ['low', '낮음', 'Low', 'Error handling'],
  ['veryLow', '매우 낮음', 'Very low', 'Code quality'],
] as const;

export function scanBreakdown(scan: ReviewStory['scan']) {
  return scanLevels.map(([level, key, label, checker]) => ({
    key, label, checker, count: scan && scan !== 'clear' ? scan[level] ?? 0 : 0,
  }));
}

const scanComments = new Map<string, string>();
const scanKey = (projectId: string, branch: string, type: Query[string]) =>
  JSON.stringify([projectId, branch, type || 'sast']);

export function saveScanComment(secId: string, query: Query, body: unknown) {
  const repo = repositories.find(item => item.projectId === secId);
  const comment = (body as { comment?: string } | undefined)?.comment?.trim();
  if (!repo || !comment) throw new Error('Invalid scan comment');
  scanComments.set(scanKey(secId, String(query.systemEnv || repo.default_branch), query.vulnType), comment);
}

// The same scan can be opened from the organization, repository or MR.
function scanRecord(repo: Repository, query: Query) {
  const review = storiesFor(repo).find(item => query.deployCode
    ? item.id === Number(query.deployCode)
    : item.branch === query.systemEnv && item.scan);
  const branch = review?.branch ?? String(query.systemEnv || repo.default_branch);
  const comment = scanComments.get(scanKey(repo.projectId, branch, query.vulnType));
  const run = pipelineRuns(repo).find(item => item.ref === branch);
  const levels = scanBreakdown(review ? review.scan : repo.id % 2 ? 'clear' : { medium: 1 });
  const created = date(0, review ? automatedReviewMinutes(review).scanFinished : 15 + repo.id % 60);
  const locations = review?.changes.flatMap(([file, , revision]) =>
    revision.content.split('\n').flatMap((line, index) =>
      line.trim() ? [{ file, line: index + 1 }] : []),
  ) ?? [{ file: 'src/index.ts', line: 1 }];
  let index = 0;
  const vulnData = levels.flatMap(({ label, checker, count }) => Array.from({ length: count }, () => {
    const { file, line } = locations[index % locations.length];
    index++;
    return {
      ID: String(index), Type: review ? checker + ' review' : 'Code quality review', Severity: label,
      File: file, Language: 'TypeScript', Line: String(line),
      'Detected at': created, Checker: review ? checker : 'Style check',
    };
  }));
  return {
    id: repo.id, prjId: repo.projectId, prjNm: repo.name, vulnType: query.vulnType ?? 'sast',
    systemEnv: branch, branchName: branch, gitType: currentUser.gitType,
    bankCode: review ? String(review.id) : 'DEV-' + repo.id,
    deployCode: review ? String(review.id) : undefined,
    jenkinsId: run?.id.toString(),
    status: review ? 'Y' : 'SUCCESS', approveCheck: vulnData.length && !comment ? 'N' : 'Y', createAt: created,
    ...(comment && { comment, commentUserId: currentUser.userId, commentUserNm: currentUser.name }),
    secInfoData: {
      vulnId: repo.projectId, vulnDataSeverity: Object.fromEntries(levels.map(({ key, count }) => [key, count])),
      vulnData,
    },
  };
}

export function buildData(path: string, query: Query) {
  const parts = path.split('/');
  const isScan = path.startsWith('/mngt/sec');
  const projectId = isScan ? query.prjId ?? parts[4] : parts.length >= 6 ? parts[4] : parts[3];
  const repo = repositories.find(item => item.projectId === String(projectId)) ?? repositories[0];
  if (isScan && parts[3] !== 'pipeline') {
    if (parts[3]) {
      const target = repositories.find(item => item.projectId === parts[3]);
      return { secInfoData: target && scanRecord(target, query) };
    }
    const selected = repositories.filter(item => !query.prjId || item.projectId === String(query.prjId));
    const secList = selected.filter(item => !query.deployCode ||
      storiesFor(item).some(story => story.id === Number(query.deployCode) && story.scan))
      .map(item => scanRecord(item, query));
    return { secList };
  }
  const runs = pipelineRuns(repo);
  const toPipeline = ({ id, ref, sha, status, started }: (typeof runs)[number]) => ({
    id, project_id: repo.id, sha, ref, status,
    created_at: date(0, started), updated_at: date(0, Math.max(0, started - 4)),
    projectNm: repo.name, jobName: repo.name,
    builds: [{ id: String(id), displayName: '#' + id, timestamp: Date.parse(date(0, started)),
      result: status === 'success' ? 'SUCCESS' : status === 'failed' ? 'FAILURE' : status === 'canceled' ? 'ABORTED' : null,
      inProgress: status === 'running', actions: [{ parameters: [{ name: 'BRANCH', value: ref }] }] }],
  });
  if (parts.length >= 6) {
    const isJob = parts[5] === 'job';
    const buildId = isJob ? parts[6].slice(0, -1) : parts[5];
    const source = runs.find(item => String(item.id) === buildId) ?? runs[0];
    const run = toPipeline(source);
    const triggeredBy = 'author' in source ? source.author : currentUser.name;
    const steps = stages.map((stage, index) => {
      const status = run.status === 'pending' ? 'pending'
        : run.status === 'success' || index === 0 ? 'success' : index === 1 ? run.status : 'skipped';
      const start = Date.parse(run.created_at) + index * 60000;
      const job = {
        id: jobIdFor(run.id, stage.id), name: ['compile', 'regression-tests', 'code-review', 'preview'][index],
        status, started_at: status === 'pending' ? undefined : new Date(start).toISOString(),
        finished_at: status === 'running' || status === 'skipped' || status === 'pending'
          ? undefined : new Date(start + stage.durationMillis).toISOString(),
      };
      return {
        ...stage, status, startTimeMillis: start, created_at: run.created_at,
        started_at: job.started_at, finished_at: job.finished_at, jobs: [job],
      };
    });
    if (parts.length >= 7) {
      const step = steps.find(stage => (isJob ? stage.jobs[0].id : stage.id) === parts[6]) ?? steps[0];
      const summary = step.name === 'Test' && 'testLog' in source && source.testLog
        ? source.testLog : step.name + ' · ' + step.status;
      const text = [repo.name + ' / ' + run.ref, run.sha.slice(0, 8) + ' · ' + step.jobs[0].name, summary].join('\n');
      if (isJob) return { logs: text };
      return { log: { stageNm: step.name, logList: [{ nodeId: step.id, nodeNm: step.name, nodeStatus: step.status.toUpperCase(), text }] } };
    }
    // List-only "builds" would be interpreted as additional jobs by the detail view.
    return { detail: {
      id: String(run.id), project_id: repo.id, name: repo.name, projectNm: repo.name, jobName: repo.name,
      sha: run.sha, ref: run.ref, status: run.status, created_at: run.created_at, updated_at: run.updated_at,
      triggeredBy, stages: steps,
    } };
  }
  const matched = runs.filter(run => !query.sha || run.sha === query.sha).map(toPipeline);
  return {
    pipeline: matched, pipelineCnt: matched.length,
    info: [{ ...servers[0], projectId: repo.projectId, projectNm: repo.name, pipelineNm: repo.name }],
  };
}
