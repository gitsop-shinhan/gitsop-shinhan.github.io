import { eventMinutes, reviewRuns, storiesFor, storyCommits } from './review-stories.ts';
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

function pipelineRuns(repo: Repository) {
  const refs = repo.id === frontendId ? frontendBranches : branches;
  const reviews = storiesFor(repo).filter(story => story.pipeline);
  return [
    ...refs.slice(0, 2).map((branch, i) => ({
      ref: branch.name, sha: branch.commit.id, status: 'success', started: i * 1440 + 10,
    })),
    ...reviews.flatMap(story => reviewRuns(story).map(attempt => ({
      ...attempt, ref: story.branch, sha: storyCommits(story)[0].id, author: members[story.author].name,
    }))),
    ...refs.slice(2 + reviews.length).map((branch, i) => ({
      ref: branch.name, sha: branch.commit.id, status: 'success', started: (i + 2) * 1440,
    })),
  ];
}

// The same scan can be opened from the organization, repository or MR.
function scanRecord(repo: Repository, query: Query) {
  const review = storiesFor(repo).find(item => query.deployCode
    ? item.id === Number(query.deployCode)
    : item.branch === query.systemEnv && item.scan);
  const branch = review?.branch ?? String(query.systemEnv || repo.default_branch);
  const run = pipelineRuns(repo).findIndex(item => item.ref === branch);
  const clear = review ? review.scan === 'clear' : repo.id % 2 === 1;
  const created = date(0, review ? eventMinutes(review, 0.85) : 15 + repo.id % 60);
  const file = review?.changes[0][0] ?? 'src/index.ts';
  return {
    id: repo.id, prjId: repo.projectId, prjNm: repo.name, vulnType: query.vulnType ?? 'sast',
    systemEnv: branch, branchName: branch, gitType: currentUser.gitType,
    bankCode: review ? String(review.id) : 'DEV-' + repo.id,
    deployCode: review ? String(review.id) : undefined,
    jenkinsId: run < 0 ? undefined : String(301 - run),
    status: review ? 'Y' : 'SUCCESS', approveCheck: clear ? 'Y' : 'N', createAt: created,
    secInfoData: {
      vulnId: repo.projectId, vulnDataSeverity: { Medium: clear ? 0 : 1 },
      vulnData: clear ? [] : [{
        ID: '1', Type: review ? 'Cache scope review' : 'Code quality review', Severity: 'Medium',
        File: file, Language: 'TypeScript', Line: String(review?.changes[0][2].line ?? 1),
        'Detected at': created, Checker: review ? 'Workspace isolation' : 'Style check',
      }],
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
  const pipeline = runs.map(({ ref, sha, status, started }, i) => ({
    id: 301 - i, project_id: repo.id, sha, ref, status,
    created_at: date(0, started), updated_at: date(0, Math.max(0, started - 4)),
    projectNm: repo.name, jobName: repo.name,
    builds: [{ id: String(301 - i), displayName: '#' + (301 - i), timestamp: Date.parse(date(0, started)),
      result: status === 'success' ? 'SUCCESS' : status === 'failed' ? 'FAILURE' : status === 'canceled' ? 'ABORTED' : null,
      inProgress: status === 'running', actions: [{ parameters: [{ name: 'BRANCH', value: ref }] }] }],
  }));
  if (parts.length >= 6) {
    const isJob = parts[5] === 'job';
    const buildId = isJob ? parts[6].slice(0, -1) : parts[5];
    const run = pipeline.find(item => String(item.id) === buildId) ?? pipeline[0];
    const source = runs[pipeline.indexOf(run)];
    const triggeredBy = 'author' in source ? source.author : currentUser.name;
    const steps = stages.map((stage, index) => {
      const status = run.status === 'success' || index === 0 ? 'success' : index === 1 ? run.status : 'skipped';
      const start = Date.parse(run.created_at) + index * 60000;
      const job = {
        id: jobIdFor(run.id, stage.id), name: ['compile', 'regression-tests', 'code-review', 'preview'][index],
        status, started_at: new Date(start).toISOString(),
        finished_at: status === 'running' || status === 'skipped' ? undefined : new Date(start + stage.durationMillis).toISOString(),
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
  const matched = pipeline.filter(run => !query.sha || run.sha === query.sha);
  return {
    pipeline: matched, pipelineCnt: matched.length,
    info: [{ ...servers[0], projectId: repo.projectId, projectNm: repo.name, pipelineNm: repo.name }],
  };
}
