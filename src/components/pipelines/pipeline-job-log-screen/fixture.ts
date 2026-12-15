import type { PipelineJobLogData } from './types';

const logHeader = [
  '\u001b[90mRunning with gitlab-runner 16.9.1 (a4f9f98e)\u001b[0m',
  '\u001b[34mPreparing the "docker" executor\u001b[0m',
  '\u001b[36mUsing Docker executor with image node:20-alpine ...\u001b[0m',
  '\u001b[35mFetching changes with git depth set to 20...\u001b[0m',
  '\u001b[32m$ pnpm install --frozen-lockfile\u001b[0m',
  '\u001b[32mLockfile is up to date, resolution step is skipped\u001b[0m',
  '\u001b[30;43m WARN \u001b[0m\u001b[33m deprecated package "left-pad@1.3.0"\u001b[0m',
  '\u001b[32m$ pnpm test -- --runInBand\u001b[0m',
  '\u001b[1;32mPASS\u001b[0m src/components/pipelines/pipeline-datail-screen/index.test.tsx',
  '\u001b[1;31mFAIL\u001b[0m src/components/pipelines/pipeline-job-log-screen/index.test.tsx',
  '  \u001b[31mExpected status 200, received 500\u001b[0m',
  '\u001b[36mRetrying request in 2.0s...\u001b[0m',
  '\u001b[1;32mPASS\u001b[0m src/components/pipelines/pipeline-job-log-screen/index.test.tsx',
  '\u001b[38;5;214mArtifacts: https://example.com/artifacts/1245\u001b[0m',
];

const longStreamingLines = Array.from({ length: 260 }, (_, index) => {
  const lineNo = `${index + 1}`.padStart(3, '0');

  if ((index + 1) % 57 === 0) {
    return `\u001b[31m[${lineNo}] retryable error: upstream timeout, attempt ${(index + 1) / 57}\u001b[0m`;
  }

  if ((index + 1) % 23 === 0) {
    return `\u001b[33m[${lineNo}] warning: cache miss on layer ${(index + 1) * 3}\u001b[0m`;
  }

  if ((index + 1) % 11 === 0) {
    return `\u001b[36m[${lineNo}] pulling artifact chunk ${index + 1}/260 ...\u001b[0m`;
  }

  if ((index + 1) % 7 === 0) {
    return `\u001b[38;5;214m[${lineNo}] progress marker: deploying service shard-${((index + 1) % 9) + 1}\u001b[0m`;
  }

  return `\u001b[90m[${lineNo}] heartbeat: deploy_staging job is still running\u001b[0m`;
});

const logFooter = [
  '\u001b[2mCleaning up project directory and file based variables\u001b[0m',
  '\u001b[32mUploading artifacts for successful job\u001b[0m',
  '\u001b[1;32mJob succeeded\u001b[0m',
];

const mockAnsiLog = [...logHeader, ...longStreamingLines, ...logFooter].join('\n');

export const mockPipelineJobLog: PipelineJobLogData = {
  pipelineIid: '3412',
  pipelineName: 'CI / Build and Test',
  jobId: 'job-8',
  jobName: 'deploy_staging',
  status: 'running',
  stageName: 'deploy',
  branchName: 'feature/pipeline-job-log',
  commitSha: '9f83bd4ab02901e1b0ea22c8b2f34ab566fe1a31',
  commitTitle: 'feat: render ansi colored logs for pipeline job detail',
  source: 'mr',
  startedAt: '2026-02-11T01:31:00Z',
  finishedAt: '2026-02-11T03:14:00Z',
  durationSec: 418,
  runnerName: 'docker-runner-prod-03',
  stages: [
    {
      name: 'prepare',
      jobs: [
        { id: 'job-1', name: 'install_dependencies', status: 'success' },
        { id: 'job-2', name: 'restore_cache', status: 'success' },
      ],
    },
    {
      name: 'build',
      jobs: [
        { id: 'job-3', name: 'build_web', status: 'success' },
        { id: 'job-4', name: 'build_assets', status: 'success' },
      ],
    },
    {
      name: 'test',
      jobs: [
        { id: 'job-5', name: 'test_unit', status: 'failed' },
        { id: 'job-6', name: 'test_e2e', status: 'pending' },
        { id: 'job-7', name: 'test_lint', status: 'success' },
      ],
    },
    {
      name: 'deploy',
      jobs: [
        { id: 'job-8', name: 'deploy_staging', status: 'running' },
        { id: 'job-9', name: 'smoke_check', status: 'canceled' },
        { id: 'job-10', name: 'deploy_production_manual', status: 'manual' },
      ],
    },
  ],
  rawLog: mockAnsiLog,
  isLive: true,
};
