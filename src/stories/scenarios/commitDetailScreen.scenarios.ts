import type { CommitDetailScreenProps } from '@/components/commits/commit-detail-screen';
import { createCommitDetailScreenActions } from '@/components/commits/commit-detail-screen/actions';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions = createCommitDetailScreenActions();

type Scenario = CommitDetailScreenProps;

const baseData = {
  commitId: '769b1ceed2f9c54bbcac5e8c829f2ac8d07069fc',
  title: '.gitlab-ci.yml 파일 업데이트',
  authorName: '김신한',
  committedAt: '2026-03-25T01:00:00Z',
  parentCommitId: '6d13a6431d2f0a8f3c81a9c3f6ef8440123ab7773',
  relatedBranches: ['dev', 'release/2026.03'],
  relatedTags: [
    { name: 'v1.1.0', targetSha: '769b1ceed2f9c54bbcac5e8c829f2ac8d07069fc' },
    { name: 'qa-2026.03', targetSha: '769b1ceed2f9c54bbcac5e8c829f2ac8d07069fc' },
  ],
  relatedMergeRequests: [
    { label: '!109264', requestId: 109264 },
    { label: '!109265', requestId: 109265 },
  ],
  relatedPipeline: {
    iid: '3412',
    status: 'success' as const,
    startedAt: '2026-03-23T01:00:00Z',
    stages: [
      { name: 'lint', status: 'success' as const },
      { name: 'unit-test', status: 'success' as const },
      { name: 'deploy', status: 'failed' as const },
      { name: 'smoke', status: 'success' as const },
      { name: 'notify', status: 'manual' as const },
    ],
  },
  changes: [
    {
      id: 'diff-1',
      filename: '.gitlab-ci.yml',
      oldCode: 'stages:\n  - build\n\nbuild:\n  script:\n    - pnpm lint\n',
      newCode: 'stages:\n  - build\n  - deploy\n\nbuild:\n  script:\n    - pnpm lint\n\ndeploy:\n  script:\n    - pnpm build\n',
    },
    {
      id: 'diff-2',
      filename: 'src/ReactVersion.js',
      oldCode: 'export const version = "2026.03.24";\nexport const channel = "stable";\n',
      newCode: 'export const version = "2026.03.25";\nexport const channel = "stable";\nexport const releaseNote = "commit detail figma sync";\n',
    },
    {
      id: 'diff-3',
      filename: 'src/app/api/health/check.ts',
      oldCode: 'export async function GET() {\n  return Response.json({ ok: true });\n}\n',
      newCode: 'export async function GET() {\n  return Response.json({ ok: true, revision: "769b1cee" });\n}\n',
    },
  ],
};

export const commitDetailScreenScenarios: {
  happyPath: Scenario;
  emptyResult: Scenario;
  error: Scenario;
} = {
  happyPath: {
    data: baseData,
    actions: baseActions,
  },
  emptyResult: {
    data: {
      ...baseData,
      changes: [],
      relatedBranches: [],
      relatedTags: [],
      relatedMergeRequests: [],
      relatedPipeline: undefined,
      parentCommitId: undefined,
    },
    actions: baseActions,
  },
  error: {
    data: baseData,
    actions: createScenarioActions(baseActions, {
      onBackToList: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to navigate',
      }),
    }),
  },
};
