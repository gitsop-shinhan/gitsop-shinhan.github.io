import assert from 'node:assert/strict';
import test from 'node:test';
import type { ReviewThread } from '@/types/review';
import type { DashboardActivityDiffItem } from '@/lib/activity/dashboard-inline-diff-context';
import {
  applyMrDetailInlineDiffItems,
  applyMrDetailInlineDiffRefs,
  applyMrDetailInlineDiffMeta,
  applyMrDetailInlineDiffThreads,
  createMrDetailInlineDiffContextState,
  resolveMrDetailInlineDiffContextByState,
} from './mr-detail-inline-diff-context.ts';

const createThread = (input: {
  threadId: number;
  projectId?: number | null;
  mrInfoSeq?: string;
  oldPath?: string;
  newPath?: string;
  oldLine?: number;
  newLine?: number;
}): ReviewThread => ({
  id: input.threadId,
  position: {
    positionType: 'text',
    baseSha: 'base',
    startSha: 'start',
    headSha: 'head',
    oldPath: input.oldPath ?? 'src/file.ts',
    newPath: input.newPath ?? 'src/file.ts',
    oldLine: input.oldLine ?? null,
    newLine: input.newLine ?? null,
  },
  reviews: [
    {
      id: input.threadId,
      parentId: 0,
      mrInfoSeq: input.mrInfoSeq ?? '9001',
      userId: 'alice',
      userNm: 'Alice',
      reviewText: {
        type: 'DIFF_COMMENT_ADDED',
        comment: 'looks good',
        activityTemplate: input.projectId === null
          ? undefined
          : {
              projectId: input.projectId ?? 77,
            },
      },
    },
  ],
});

const matchingDiffItems: DashboardActivityDiffItem[] = [
  {
    old_path: 'src/file.ts',
    new_path: 'src/file.ts',
    diff: [
      '@@ -10,5 +10,5 @@',
      ' const beforeOne = 1;',
      ' const beforeTwo = 2;',
      '-const oldValue = 3;',
      '+const newValue = 3;',
      ' const afterOne = 4;',
      ' const afterTwo = 5;',
    ].join('\n'),
  },
];

const matchingDiffRefs = {
  baseSha: 'base',
  startSha: 'start',
  headSha: 'head',
};

test('returns empty context when required inputs are missing', () => {
  const cases = [
    createMrDetailInlineDiffContextState(),
    applyMrDetailInlineDiffMeta(createMrDetailInlineDiffContextState(), {
      projectId: 77,
      mrInfoSeq: '',
    }),
    applyMrDetailInlineDiffMeta(createMrDetailInlineDiffContextState(), {
      projectId: 0,
      mrInfoSeq: '9001',
    }),
    applyMrDetailInlineDiffThreads(createMrDetailInlineDiffContextState(), [createThread({ threadId: 101 })]),
    applyMrDetailInlineDiffItems(createMrDetailInlineDiffContextState(), matchingDiffItems),
  ];

  cases.forEach((state) => {
    assert.deepEqual(resolveMrDetailInlineDiffContextByState(state), {});
  });
});

test('builds context for new-line inline diff threads', () => {
  let state = createMrDetailInlineDiffContextState();
  state = applyMrDetailInlineDiffMeta(state, { projectId: 77, mrInfoSeq: '9001' });
  state = applyMrDetailInlineDiffThreads(state, [createThread({ threadId: 101, newLine: 12 })]);
  state = applyMrDetailInlineDiffItems(state, matchingDiffItems);
  state = applyMrDetailInlineDiffRefs(state, matchingDiffRefs);

  const result = resolveMrDetailInlineDiffContextByState(state);

  assert.match(result[101]?.oldCode ?? '', /const oldValue = 3;/);
  assert.match(result[101]?.newCode ?? '', /const newValue = 3;/);
});

test('builds context for comments on the first returned newdiff line', () => {
  let state = createMrDetailInlineDiffContextState();
  state = applyMrDetailInlineDiffMeta(state, { projectId: 77, mrInfoSeq: '9001' });
  state = applyMrDetailInlineDiffThreads(state, [createThread({ threadId: 104, newLine: 1 })]);
  state = applyMrDetailInlineDiffItems(state, matchingDiffItems);
  state = applyMrDetailInlineDiffRefs(state, matchingDiffRefs);

  const result = resolveMrDetailInlineDiffContextByState(state);

  assert.match(result[104]?.newCode ?? '', /const beforeOne = 1;/);
  assert.match(result[104]?.newCode ?? '', /const newValue = 3;/);
});

test('uses MR detail state meta even when activityTemplate projectId is missing', () => {
  let state = createMrDetailInlineDiffContextState();
  state = applyMrDetailInlineDiffMeta(state, { projectId: 77, mrInfoSeq: '9001' });
  state = applyMrDetailInlineDiffThreads(state, [createThread({ threadId: 103, projectId: null, newLine: 12 })]);
  state = applyMrDetailInlineDiffItems(state, matchingDiffItems);
  state = applyMrDetailInlineDiffRefs(state, matchingDiffRefs);

  const result = resolveMrDetailInlineDiffContextByState(state);

  assert.match(result[103]?.oldCode ?? '', /const oldValue = 3;/);
  assert.match(result[103]?.newCode ?? '', /const newValue = 3;/);
});

test('builds context for old-line inline diff threads', () => {
  let state = createMrDetailInlineDiffContextState();
  state = applyMrDetailInlineDiffMeta(state, { projectId: 77, mrInfoSeq: '9001' });
  state = applyMrDetailInlineDiffThreads(state, [createThread({ threadId: 102, oldLine: 12, newLine: undefined })]);
  state = applyMrDetailInlineDiffItems(state, matchingDiffItems);
  state = applyMrDetailInlineDiffRefs(state, matchingDiffRefs);

  const result = resolveMrDetailInlineDiffContextByState(state);

  assert.match(result[102]?.oldCode ?? '', /const oldValue = 3;/);
  assert.match(result[102]?.newCode ?? '', /const newValue = 3;/);
});

test('keeps only matched threads when files or lines do not match', () => {
  let state = createMrDetailInlineDiffContextState();
  state = applyMrDetailInlineDiffMeta(state, { projectId: 77, mrInfoSeq: '9001' });
  state = applyMrDetailInlineDiffThreads(state, [
    createThread({ threadId: 201, newLine: 12 }),
    createThread({ threadId: 202, newPath: 'src/other.ts', oldPath: 'src/other.ts', newLine: 12 }),
    createThread({ threadId: 203, newLine: 999 }),
  ]);
  state = applyMrDetailInlineDiffItems(state, matchingDiffItems);
  state = applyMrDetailInlineDiffRefs(state, matchingDiffRefs);

  const result = resolveMrDetailInlineDiffContextByState(state);

  assert.deepEqual(Object.keys(result).sort(), ['201']);
});

test('selects the matching file and ignores diff items without diff text', () => {
  let state = createMrDetailInlineDiffContextState();
  state = applyMrDetailInlineDiffMeta(state, { projectId: 77, mrInfoSeq: '9001' });
  state = applyMrDetailInlineDiffThreads(state, [
    createThread({ threadId: 204, newPath: 'src/target.ts', oldPath: 'src/target.ts', newLine: 12 }),
  ]);
  state = applyMrDetailInlineDiffRefs(state, matchingDiffRefs);
  state = applyMrDetailInlineDiffItems(state, [
    {
      old_path: 'src/file.ts',
      new_path: 'src/file.ts',
      diff: undefined,
    },
    {
      old_path: 'src/target.ts',
      new_path: 'src/target.ts',
      diff: matchingDiffItems[0].diff,
    },
  ]);

  const result = resolveMrDetailInlineDiffContextByState(state);

  assert.deepEqual(Object.keys(result).sort(), ['204']);
  assert.match(result[204]?.newCode ?? '', /const newValue = 3;/);
});

test('resolves the same context regardless of whether activity or diff data arrives first', () => {
  const meta = { projectId: 77, mrInfoSeq: '9001' };
  const threads = [createThread({ threadId: 301, newLine: 12 })];

  let activityFirst = createMrDetailInlineDiffContextState();
  activityFirst = applyMrDetailInlineDiffMeta(activityFirst, meta);
  activityFirst = applyMrDetailInlineDiffThreads(activityFirst, threads);
  activityFirst = applyMrDetailInlineDiffItems(activityFirst, matchingDiffItems);
  activityFirst = applyMrDetailInlineDiffRefs(activityFirst, matchingDiffRefs);

  let diffFirst = createMrDetailInlineDiffContextState();
  diffFirst = applyMrDetailInlineDiffMeta(diffFirst, meta);
  diffFirst = applyMrDetailInlineDiffItems(diffFirst, matchingDiffItems);
  diffFirst = applyMrDetailInlineDiffRefs(diffFirst, matchingDiffRefs);
  diffFirst = applyMrDetailInlineDiffThreads(diffFirst, threads);

  assert.deepEqual(
    resolveMrDetailInlineDiffContextByState(activityFirst),
    resolveMrDetailInlineDiffContextByState(diffFirst),
  );
});

test('returns empty context when diff refs are missing or mismatched', () => {
  let missingRefs = createMrDetailInlineDiffContextState();
  missingRefs = applyMrDetailInlineDiffMeta(missingRefs, { projectId: 77, mrInfoSeq: '9001' });
  missingRefs = applyMrDetailInlineDiffThreads(missingRefs, [createThread({ threadId: 401, newLine: 12 })]);
  missingRefs = applyMrDetailInlineDiffItems(missingRefs, matchingDiffItems);

  let mismatchedRefs = createMrDetailInlineDiffContextState();
  mismatchedRefs = applyMrDetailInlineDiffMeta(mismatchedRefs, { projectId: 77, mrInfoSeq: '9001' });
  mismatchedRefs = applyMrDetailInlineDiffThreads(mismatchedRefs, [createThread({ threadId: 402, newLine: 12 })]);
  mismatchedRefs = applyMrDetailInlineDiffItems(mismatchedRefs, matchingDiffItems);
  mismatchedRefs = applyMrDetailInlineDiffRefs(mismatchedRefs, {
    baseSha: 'other-base',
    startSha: 'other-start',
    headSha: 'other-head',
  });

  assert.deepEqual(resolveMrDetailInlineDiffContextByState(missingRefs), {});
  assert.deepEqual(resolveMrDetailInlineDiffContextByState(mismatchedRefs), {});
});
