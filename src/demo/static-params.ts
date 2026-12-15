import { repositories, files, commits } from './repositories.ts';
import { frontendId, frontendFiles, frontendCommits } from './frontend-repository.ts';
import { repositoryHistory, approvalReview } from './reviews.ts';
import { buildData, stages } from './builds.ts';
import { projects, milestones, tasks, projectIdOffset } from './projects.ts';

type RepoParams = { params: { repoCode: string } };
function repository({ params }: RepoParams) {
  const repo = repositories.find(item => item.name === params.repoCode);
  if (!repo) throw new Error('Unknown demo repository: ' + params.repoCode);
  return repo;
}

export const repositoryParams = () => repositories.map(repo => ({
  mainCode: repo.parentGroupNm, subCode: repo.groupNm, repoCode: repo.name,
}));

export const groupParams = () => [...new Set(repositories.map(repo => repo.groupPath)), '_/_']
  .map(path => {
    const [mainCode, subCode] = path.split('/');
    return { mainCode, subCode };
  });

export function fileParams(input: RepoParams) {
  const repo = repository(input);
  const entries = repo.id === frontendId ? frontendFiles : files;
  const paths = entries.filter(file => file.type === 'blob').map(file => file.path);
  if (repo.projectId === approvalReview.request.prjId) paths.push(approvalReview.file);
  return paths.map(path => ({ filePath: path.split('/') }));
}

export function commitParams(input: RepoParams) {
  const history = repository(input).id === frontendId ? [...frontendCommits, ...commits] : commits;
  return history.flatMap(commit => [{ ref: commit.id }, { ref: commit.short_id }]);
}

export function mergeRequestParams(input: RepoParams) {
  return repositoryHistory(repository(input).projectId).map(mr => ({ mrId: mr.mergeRequestIid }));
}

export const scanParams = () => ['sast', 'opensource', 'dast', 'container'].map(scanType => ({ scanType }));
export const securityParams = (input: RepoParams) => [{ secId: repository(input).projectId }];
export const pipelineParams = (input: RepoParams) => {
  const { pipeline } = buildData('/build/pipeline/' + repository(input).projectId, {});
  return (pipeline ?? []).map(item => ({ pipelineId: String(item.id) }));
};
export const jobParams = () => stages.map(stage => ({ jobId: stage.id }));
export const buildParams = (input: RepoParams) => pipelineParams(input).map(({ pipelineId }) => ({ buildId: pipelineId }));
export const stageParams = () => stages.map(stage => ({ stageId: stage.id }));
export const projectParams = () => projects.map(item => ({ pmsId: String(item.pmsId) }));
export const milestoneParams = () => projects.flatMap(({ pmsId }) =>
  milestones.map(item => ({ milestoneId: String(projectIdOffset(pmsId) + item.milestoneId) })),
);
export const taskParams = () => projects.flatMap(({ pmsId }) =>
  tasks.map(item => ({ taskId: String(projectIdOffset(pmsId) + item.taskId) })),
);
export const ticketParams = () => taskParams().map(({ taskId }) => ({ ticketId: taskId }));
