import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildActivityInlineDiffContextByThreadId,
  extractActivityInlineDiffContextFromPatch,
  type ActivityInlineDiffBundle,
  type ActivityInlineDiffTarget,
} from './activity-inline-diff-resolution.ts';

const matchingRefs = {
  baseSha: 'base',
  startSha: 'start',
  headSha: 'head',
};

const createTarget = (overrides: Partial<ActivityInlineDiffTarget> = {}): ActivityInlineDiffTarget => ({
  threadId: 101,
  projectId: 77,
  mrInfoSeq: '9001',
  position: {
    positionType: 'text',
    baseSha: 'base',
    startSha: 'start',
    headSha: 'head',
    oldPath: 'src/old.ts',
    newPath: 'src/new.ts',
    newLine: 12,
  },
  ...overrides,
});

const createBundle = (overrides: Partial<ActivityInlineDiffBundle> = {}): ActivityInlineDiffBundle => ({
  diffRefs: matchingRefs,
  diffItems: [
    {
      old_path: 'src/old.ts',
      new_path: 'src/new.ts',
      diff: [
        '@@ -10,5 +10,5 @@',
        ' const beforeOne = 1;',
        ' const beforeTwo = 2;',
        '-const oldValue = 3;',
        '+const exactMatch = 3;',
        ' const afterOne = 4;',
        ' const afterTwo = 5;',
      ].join('\n'),
    },
  ],
  ...overrides,
});

test('returns no inline diff context when diff refs do not match the review position', () => {
  const result = buildActivityInlineDiffContextByThreadId(
    [createTarget()],
    {
      '77:9001': createBundle({
        diffRefs: {
          baseSha: 'other-base',
          startSha: 'other-start',
          headSha: 'other-head',
        },
      }),
    },
  );

  assert.deepEqual(result, {});
});

test('prefers exact old/new path matches over looser single-path matches', () => {
  const result = buildActivityInlineDiffContextByThreadId(
    [createTarget()],
    {
      '77:9001': createBundle({
        diffItems: [
          {
            old_path: 'src/old.ts',
            new_path: 'src/other.ts',
            diff: [
              '@@ -10,5 +10,5 @@',
              ' const beforeOne = 1;',
              ' const beforeTwo = 2;',
              '-const oldValue = 3;',
              '+const looseMatch = 3;',
              ' const afterOne = 4;',
              ' const afterTwo = 5;',
            ].join('\n'),
          },
          {
            old_path: 'src/old.ts',
            new_path: 'src/new.ts',
            diff: [
              '@@ -10,5 +10,5 @@',
              ' const beforeOne = 1;',
              ' const beforeTwo = 2;',
              '-const oldValue = 3;',
              '+const exactMatch = 3;',
              ' const afterOne = 4;',
              ' const afterTwo = 5;',
            ].join('\n'),
          },
        ],
      }),
    },
  );

  assert.match(result[101]?.newCode ?? '', /const exactMatch = 3;/);
  assert.doesNotMatch(result[101]?.newCode ?? '', /const looseMatch = 3;/);
});

test('extracts inline diff context using newdiff-relative line numbers before absolute hunk lines', () => {
  const context = extractActivityInlineDiffContextFromPatch(
    [
      '@@ -10,5 +10,5 @@',
      ' const beforeOne = 1;',
      ' const beforeTwo = 2;',
      '-const oldValue = 3;',
      '+const exactMatch = 3;',
      ' const afterOne = 4;',
      ' const afterTwo = 5;',
    ].join('\n'),
    {
      positionType: 'text',
      baseSha: 'base',
      startSha: 'start',
      headSha: 'head',
      oldPath: 'src/old.ts',
      newPath: 'src/new.ts',
      newLine: 1,
    },
  );

  assert.match(context?.newCode ?? '', /const beforeOne = 1;/);
  assert.match(context?.newCode ?? '', /const exactMatch = 3;/);
});
