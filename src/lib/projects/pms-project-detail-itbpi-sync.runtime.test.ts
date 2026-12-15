import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildProjectDetailMemberSyncDiff,
  findProjectDetailItbpiMappingByProjectCode,
  resolveProjectDetailHeaderActionType,
  resolveProjectDetailSyncedDateRange,
} from '../../app/og/[organizationCode]/projects/[pmsId]/_components/project-detail.runtime.ts';

test('resolveProjectDetailHeaderActionType returns edit only for manager when project code starts with G', () => {
  assert.equal(resolveProjectDetailHeaderActionType({
    isManager: true,
    projectCode: 'G2026-0001',
  }), 'edit');

  assert.equal(resolveProjectDetailHeaderActionType({
    isManager: false,
    projectCode: 'G2026-0001',
  }), 'none');
});

test('resolveProjectDetailHeaderActionType returns syncItbpi for non-G codes regardless of role', () => {
  assert.equal(resolveProjectDetailHeaderActionType({
    isManager: true,
    projectCode: 'P2026-0001',
  }), 'syncItbpi');

  assert.equal(resolveProjectDetailHeaderActionType({
    isManager: false,
    projectCode: 'P2026-0001',
  }), 'syncItbpi');
});

test('findProjectDetailItbpiMappingByProjectCode matches only project code with exact normalized key', () => {
  const mappings = [
    {
      projectCode: 'P2026-ABC',
      projectName: 'A 프로젝트',
    },
    {
      projectCode: 'P2026-XYZ',
      projectName: 'B 프로젝트',
    },
  ];

  const matched = findProjectDetailItbpiMappingByProjectCode('p2026-abc', mappings);
  assert.equal(matched?.projectCode, 'P2026-ABC');
  assert.equal(findProjectDetailItbpiMappingByProjectCode('A 프로젝트', mappings), undefined);
});

test('resolveProjectDetailSyncedDateRange keeps current values when ITBPI dates are missing', () => {
  assert.deepEqual(resolveProjectDetailSyncedDateRange({
    detail: {
      startDate: '2026-01-01',
      endDate: '2026-12-31',
    },
    mapping: {
      projectStartDate: undefined,
      projectEndDate: undefined,
    },
  }), {
    startDate: '2026-01-01',
    endDate: '2026-12-31',
  });
});

test('buildProjectDetailMemberSyncDiff builds full overwrite add/remove sets', () => {
  const diff = buildProjectDetailMemberSyncDiff({
    currentMembers: [
      { userId: 'u1' },
      { userId: 'u2' },
      { userId: 'u3' },
    ],
    nextUserIds: ['u2', 'u4'],
  });

  assert.deepEqual(diff, {
    addedMemberIds: ['u4'],
    removedMemberIds: ['u1', 'u3'],
  });
});
