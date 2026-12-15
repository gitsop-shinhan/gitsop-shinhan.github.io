import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMergeRequestPmsInfo,
  mergeMergeRequestPmsInfo,
  resolveProjectMrPmsInfo,
  resolveMergeRequestPmsLinkContext,
} from './mr-pms-info.ts';

test('buildMergeRequestPmsInfo keeps legacy labels and explicit ids together', () => {
  const pmsInfo = buildMergeRequestPmsInfo({
    issuId: 'SOL-AAA-101',
    milestone: 'Sprint 26.03',
    pmsId: 8801,
    pmsCode: 'sol-aaa-platform',
    taskId: 9901,
    milestoneId: 7701,
  });

  assert.deepEqual(pmsInfo, {
    issuId: 'SOL-AAA-101',
    milestone: 'Sprint 26.03',
    pmsId: 8801,
    pmsCode: 'sol-aaa-platform',
    taskId: 9901,
    milestoneId: 7701,
  });
});

test('resolveMergeRequestPmsLinkContext extracts numeric ids from pmsInfo', () => {
  const context = resolveMergeRequestPmsLinkContext({
    issuId: 'SOL-AAA-101',
    milestone: 'Sprint 26.03',
    pmsId: 8801,
    pmsCode: 'sol-aaa-platform',
    taskId: 9901,
    milestoneId: 7701,
  });

  assert.deepEqual(context, {
    pmsId: 8801,
    taskId: 9901,
    milestoneId: 7701,
  });
});

test('mergeMergeRequestPmsInfo preserves explicit numeric identifiers from the next pms info payload', () => {
  const merged = mergeMergeRequestPmsInfo(
    {
      issuId: 'SOL-AAA-100',
    },
    {
      issuId: 'SOL-AAA-101',
      milestone: 'Sprint 26.03',
      pmsId: 8801,
      pmsCode: 'sol-aaa-platform',
      taskId: 9901,
      milestoneId: 7701,
    },
  );

  assert.deepEqual(merged, {
    issuId: 'SOL-AAA-101',
    milestone: 'Sprint 26.03',
    pmsId: 8801,
    pmsCode: 'sol-aaa-platform',
    taskId: 9901,
    milestoneId: 7701,
  });
});

test('resolveProjectMrPmsInfo preserves numeric identifiers added by the project detail response', () => {
  const resolved = resolveProjectMrPmsInfo(
    {
      issuId: 'SOL-AAA-101',
      milestone: 'Sprint 26.03',
    },
    {
      issuId: 'SOL-AAA-101',
      milestone: 'Sprint 26.03',
      pmsId: 8801,
      taskId: 9901,
      milestoneId: 7701,
    },
  );

  assert.deepEqual(resolved, {
    issuId: 'SOL-AAA-101',
    milestone: 'Sprint 26.03',
    pmsId: 8801,
    taskId: 9901,
    milestoneId: 7701,
  });
});
