import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getMatchedTagNames,
  isCommitMatch,
  selectRepresentativePipelineStatus,
  type BuildPipelineInfo,
  type BuildPipelineItem,
  type RepositoryTag,
} from './commit-list-enrichment.ts';

test('isCommitMatch treats short and full commit sha values as the same commit', () => {
  assert.equal(isCommitMatch('abcdef1234567890', 'abcdef12'), true);
  assert.equal(isCommitMatch('abcdef12', 'abcdef1234567890'), true);
  assert.equal(isCommitMatch('abcdef12', '12345678'), false);
});

test('getMatchedTagNames returns every unique tag matched to the target commit sha', () => {
  const tags: RepositoryTag[] = [
    { name: 'v1.0.0', commit: { id: 'abcdef1234567890' } },
    { name: 'release', commit: { short_id: 'abcdef12' } },
    { name: 'release', commit: { id: 'abcdef1234567890' } },
    { name: 'other', commit: { id: 'ffffeeeeddddcccc' } },
  ];

  assert.deepEqual(
    getMatchedTagNames(tags, 'abcdef1234567890'),
    ['v1.0.0', 'release'],
  );
});

test('selectRepresentativePipelineStatus prefers the selected branch when multiple pipelines match the same commit', () => {
  const pipelines: BuildPipelineItem[] = [
    {
      id: 10,
      sha: 'abcdef1234567890',
      ref: 'main',
      status: 'failed',
      started_at: '2026-04-03T10:00:00Z',
    },
    {
      id: 11,
      sha: 'abcdef1234567890',
      ref: 'feature/test',
      status: 'success',
      started_at: '2026-04-03T11:00:00Z',
    },
  ];

  assert.equal(
    selectRepresentativePipelineStatus({
      pipelines,
      commitId: 'abcdef1234567890',
      selectedBranch: 'main',
    }),
    'failed',
  );
});

test('selectRepresentativePipelineStatus falls back to the most recent started_at and created_at values', () => {
  const pipelines: BuildPipelineItem[] = [
    {
      id: 20,
      sha: 'abcdef1234567890',
      status: 'failed',
      created_at: '2026-04-03T10:00:00Z',
    },
    {
      id: 21,
      sha: 'abcdef1234567890',
      status: 'running',
      created_at: '2026-04-03T12:00:00Z',
    },
    {
      id: 22,
      sha: 'abcdef1234567890',
      status: 'success',
      started_at: '2026-04-03T13:00:00Z',
      created_at: '2026-04-03T09:00:00Z',
    },
  ];

  assert.equal(
    selectRepresentativePipelineStatus({
      pipelines,
      commitId: 'abcdef1234567890',
    }),
    'passed',
  );
});

test('selectRepresentativePipelineStatus reads Jenkins build sha and branch parameters when needed', () => {
  const infos: BuildPipelineInfo[] = [
    {
      cicdToolNm: 'Jenkins',
      pipelineNm: 'deploy',
    },
  ];
  const pipelines: BuildPipelineItem[] = [
    {
      id: 30,
      status: 'failed',
      builds: [
        {
          id: 301,
          result: 'FAILED',
          timestamp: '2026-04-03T10:00:00Z',
          actions: [
            {
              parameters: [
                { name: 'sha', value: '1111111111111111' },
                { name: 'branch', value: 'feature/a' },
              ],
            },
          ],
        },
        {
          id: 302,
          result: 'SUCCESS',
          timestamp: '2026-04-03T11:00:00Z',
          actions: [
            {
              parameters: [
                { name: 'sha', value: 'abcdef1234567890' },
                { name: 'branch', value: 'main' },
              ],
            },
          ],
        },
      ],
    },
  ];

  assert.equal(
    selectRepresentativePipelineStatus({
      pipelines,
      infos,
      commitId: 'abcdef1234567890',
      selectedBranch: 'main',
    }),
    'passed',
  );
});
