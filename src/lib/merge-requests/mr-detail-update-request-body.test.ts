import assert from 'node:assert/strict';
import test from 'node:test';
import { buildMrDetailUpdateRequestBody } from './mr-detail-update-request-body.ts';

test('buildMrDetailUpdateRequestBody maps an unchecked delete-source-branch option to delYn N', () => {
  const body = buildMrDetailUpdateRequestBody({
    mrInfoSeq: 218,
    description: 'MR description',
    issueId: 'issue-438',
    milestoneId: '11',
    deleteSourceBranchAfterMerge: false,
    pluginsInfo: {},
  });

  assert.equal(body.delYn, 'N');
});

test('buildMrDetailUpdateRequestBody preserves numeric pms identifiers while updating legacy labels', () => {
  const body = buildMrDetailUpdateRequestBody({
    mrInfoSeq: 218,
    description: 'MR description',
    issueId: 'SOL-AAA-101',
    milestoneId: 'Sprint 26.03',
    pmsInfo: {
      pmsId: 8801,
      pmsCode: 'sol-aaa-platform',
      taskId: 9901,
      milestoneId: 7701,
    },
    deleteSourceBranchAfterMerge: true,
    pluginsInfo: {},
  });

  assert.deepEqual(body.pmsInfo, {
    issuId: 'SOL-AAA-101',
    milestone: 'Sprint 26.03',
    pmsId: 8801,
    pmsCode: 'sol-aaa-platform',
    taskId: 9901,
    milestoneId: 7701,
  });
});
