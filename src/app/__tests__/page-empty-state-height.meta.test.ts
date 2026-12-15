import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const readSource = (relativePath: string) => (
  readFileSync(join(process.cwd(), relativePath), 'utf8')
);

test('defines a shared page empty-state utility with 600px min-height', () => {
  const globalsCssSource = readSource('src/app/globals.css');

  assert.match(
    globalsCssSource,
    /\.page-empty-state\s*\{[\s\S]*min-height:\s*600px;[\s\S]*\}/,
  );
});

test('wires the shared page empty-state utility into the approved page-level empty screens only', () => {
  const targetFiles = [
    'src/components/projects/project-list-screen/index.tsx',
    'src/components/projects/project-task-list-screen/index.tsx',
    'src/components/tags/tags-screen/tags-screen.tsx',
    'src/components/branches/branches-screen/index.tsx',
    'src/components/merge-requests/table-mr/index.tsx',
    'src/components/pipelines/pipeline-list-screen/index.tsx',
    'src/components/commits/commit-list-screen/index.tsx',
  ];

  targetFiles.forEach((relativePath) => {
    assert.match(
      readSource(relativePath),
      /page-empty-state/,
      `${relativePath} should use the shared page empty-state utility`,
    );
  });
});

test('removes superseded per-screen empty helper classes from the updated shared-empty targets', () => {
  const removedClassChecks = [
    {
      path: 'src/components/projects/project-task-list-screen/project-task-list-screen.module.css',
      pattern: /\.emptyWrap\s*\{/,
    },
    {
      path: 'src/components/tags/tags-screen/tags-screen.module.css',
      pattern: /\.emptyWrapper\s*\{/,
    },
    {
      path: 'src/components/branches/branches-screen/branches-screen.module.css',
      pattern: /\.emptyState\s*\{/,
    },
  ] as const;

  removedClassChecks.forEach(({ path, pattern }) => {
    assert.doesNotMatch(
      readSource(path),
      pattern,
      `${path} should not keep the old empty helper class after adopting page-empty-state`,
    );
  });
});
