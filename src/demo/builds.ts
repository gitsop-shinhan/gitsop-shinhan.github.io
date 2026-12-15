import { date, type Query } from './common.ts';
import { frontendBranches, frontendId } from './frontend-repository.ts';
import { branches, repositories, servers } from './repositories.ts';
import { currentUser } from './team.ts';

export const stages = ['Build', 'Test', 'Review', 'Deploy'].map((name, i) => ({
  id: String(i + 1), name, stage: name, status: 'success', duration: 50, durationMillis: 50000,
  startTimeMillis: Date.parse(date(0, 10 - i)), created_at: date(0, 10 - i),
  started_at: date(0, 10 - i), finished_at: date(0, 9 - i),
}));
const logs = 'Preparing workspace...\nInstalling dependencies...\nRunning checks...\nAll checks passed.\nJob succeeded.';

export function buildData(path: string, query: Query) {
  const parts = path.split('/');
  const isScan = path.startsWith('/mngt/sec');
  const projectId = isScan ? query.prjId ?? parts[4] : parts[3];
  const repo = repositories.find(item => item.projectId === String(projectId)) ?? repositories[0];
  if (isScan && parts[3] !== 'pipeline') {
    const secList = repositories.filter(item => !query.prjId || item.projectId === String(query.prjId))
      .map((item, index) => ({
        id: item.id, prjId: item.projectId, prjNm: item.name, vulnType: query.vulnType ?? 'sparrow',
        systemEnv: 'main', branchName: 'main', gitType: currentUser.gitType, bankCode: 'DEV-' + item.id,
        jenkinsId: '301', status: 'SUCCESS', approveCheck: item.id % 2 ? 'Y' : 'N', createAt: date(index, 15),
        secInfoData: {
          vulnId: String(item.id), vulnDataSeverity: { Medium: item.id % 2 ? 0 : 1 },
          vulnData: item.id % 2 ? [] : [{
            ID: '1', Type: 'Code quality review', Severity: 'Medium', File: 'index.ts', Language: 'TypeScript', Line: '12',
            'Detected at': date(1), Checker: 'Style check',
          }],
        },
      }));
    return parts[3] ? { secInfoData: secList.find(item => item.id === Number(parts[3])) } : { secList };
  }
  if (path.includes('/job/')) return { logs };
  if (parts.length >= 7) {
    return { log: { stageNm: 'Build', logList: [{ nodeId: '1', nodeNm: 'Build', nodeStatus: 'SUCCESS', text: logs }] } };
  }
  if (parts.length === 6) return { detail: { id: parts[5], name: repo.name, status: 'SUCCESS', stages } };

  const refs = repo.id === frontendId ? frontendBranches : branches;
  const pipeline = refs.map((branch, i) => ({
    id: 301 - i, project_id: repo.id, sha: branch.commit.id, ref: branch.name,
    status: i === 2 ? 'failed' : 'success', created_at: date(i, 10), updated_at: date(i, 6),
    projectNm: repo.name, jobName: repo.name,
    builds: [{ id: String(301 - i), displayName: '#' + (301 - i), timestamp: Date.parse(date(i, 10)),
      result: i === 2 ? 'FAILURE' : 'SUCCESS', inProgress: false,
      actions: [{ parameters: [{ name: 'BRANCH', value: branch.name }] }] }],
  }));
  return {
    pipeline, pipelineCnt: pipeline.length,
    info: [{ ...servers[0], projectId: repo.projectId, projectNm: repo.name, pipelineNm: repo.name }],
  };
}
