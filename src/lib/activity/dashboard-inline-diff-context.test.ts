import assert from 'node:assert/strict';
import test from 'node:test';
import type { ReviewThread } from '../../types/review.ts';
import {
  buildDashboardInlineDiffContextByThreadId,
  collectDashboardInlineDiffTargets,
  extractInlineDiffContextFromPatch,
} from './dashboard-inline-diff-context.ts';

test('collectDashboardInlineDiffTargets gathers project, mr, and position for inline activity threads', () => {
  const threads: ReviewThread[] = [
    {
      id: 101,
      position: {
        positionType: 'text',
        baseSha: 'base',
        startSha: 'start',
        headSha: 'head',
        oldPath: 'src/file.ts',
        newPath: 'src/file.ts',
        newLine: 12,
      },
      reviews: [
        {
          id: 101,
          parentId: 0,
          mrInfoSeq: '9001',
          userId: 'alice',
          userNm: 'Alice',
          reviewText: {
            type: 'DIFF_COMMENT_ADDED',
            comment: 'looks good',
            activityTemplate: {
              projectId: 77,
            },
          },
        },
      ],
    },
  ];

  assert.deepEqual(collectDashboardInlineDiffTargets(threads), [
    {
      threadId: 101,
      projectId: 77,
      mrInfoSeq: '9001',
      position: threads[0].position,
    },
  ]);
});

test('extractInlineDiffContextFromPatch returns code around the positioned hunk', () => {
  const patch = [
    '@@ -10,5 +10,5 @@',
    ' const beforeOne = 1;',
    ' const beforeTwo = 2;',
    '-const oldValue = 3;',
    '+const newValue = 3;',
    ' const afterOne = 4;',
    ' const afterTwo = 5;',
  ].join('\n');

  const context = extractInlineDiffContextFromPatch(patch, {
    positionType: 'text',
    baseSha: 'base',
    startSha: 'start',
    headSha: 'head',
    oldPath: 'src/file.ts',
    newPath: 'src/file.ts',
    newLine: 12,
  });

  assert.ok(context);
  assert.match(context!.oldCode, /const oldValue = 3;/);
  assert.match(context!.newCode, /const newValue = 3;/);
  assert.match(context!.newCode, /const afterOne = 4;/);
});

test('buildDashboardInlineDiffContextByThreadId matches diff files by position path', () => {
  const targets = [
    {
      threadId: 101,
      projectId: 77,
      mrInfoSeq: '9001',
      position: {
        positionType: 'text' as const,
        baseSha: 'base',
        startSha: 'start',
        headSha: 'head',
        oldPath: 'src/file.ts',
        newPath: 'src/file.ts',
        newLine: 12,
      },
    },
  ];

  const result = buildDashboardInlineDiffContextByThreadId(targets, {
    '77:9001': {
      diffRefs: {
        baseSha: 'base',
        startSha: 'start',
        headSha: 'head',
      },
      diffItems: [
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
      ],
    },
  });

  assert.match(result[101]?.oldCode ?? '', /const oldValue = 3;/);
  assert.match(result[101]?.newCode ?? '', /const newValue = 3;/);
});
