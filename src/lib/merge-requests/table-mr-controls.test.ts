import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FIXED_TABLE_MR_APPROVAL_FILTER_STATUSES,
  buildFixedTableMRApprovalFilterOptions,
  filterTableMRRows,
  parseTableMRUpdatedAtSortState,
  serializeTableMRUpdatedAtSortState,
  sortTableMRRowsByUpdatedAt,
  toggleTableMRUpdatedAtSortState,
  type SortableMRTableRow,
} from './table-mr-controls.ts';

const rows: SortableMRTableRow[] = [
  {
    key: '101',
    id: 101,
    mrIid: '101',
    title: '첫 번째 MR',
    createdAt: '3시간 전',
    updatedAt: '3시간 전',
    updatedAtTimestamp: 100,
    projectName: 'alpha-repo',
    author: 'Kim',
    reviewers: [],
    mrState: 'open',
    approvalStatus: 'pending',
  },
  {
    key: '102',
    id: 102,
    mrIid: '102',
    title: '두 번째 MR',
    createdAt: '2시간 전',
    updatedAt: '2시간 전',
    updatedAtTimestamp: 300,
    projectName: 'beta-repo',
    author: 'Lee',
    reviewers: [],
    mrState: 'open',
    approvalStatus: 'approved',
  },
  {
    key: '103',
    id: 103,
    mrIid: '103',
    title: '세 번째 MR',
    createdAt: '1시간 전',
    updatedAt: '1시간 전',
    updatedAtTimestamp: 300,
    projectName: 'gamma-repo',
    author: 'Park',
    reviewers: [],
    mrState: 'merged',
    approvalStatus: 'changes_requested',
  },
];

test('approval status filter options stay fixed to the shared pending-approved-rejected set', () => {
  assert.deepEqual(FIXED_TABLE_MR_APPROVAL_FILTER_STATUSES, [
    'pending',
    'approved',
    'changes_requested',
  ]);

  const options = buildFixedTableMRApprovalFilterOptions((key) => ({
    'status.pending': '승인 대기',
    'status.approved': '승인 완료',
    'status.changesRequested': '승인 반려',
  }[key] ?? key));

  assert.deepEqual(options, [
    { value: 'pending', label: '승인 대기' },
    { value: 'approved', label: '승인 완료' },
    { value: 'changes_requested', label: '승인 반려' },
  ]);
});

test('sortTableMRRowsByUpdatedAt sorts by timestamp and then by MR id', () => {
  assert.deepEqual(
    sortTableMRRowsByUpdatedAt(rows, 'desc').map((row) => row.id),
    [103, 102, 101],
  );

  assert.deepEqual(
    sortTableMRRowsByUpdatedAt(rows, 'asc').map((row) => row.id),
    [101, 102, 103],
  );
});

test('updated-at sorter state starts as latest-inactive and then stays active while toggling directions', () => {
  assert.deepEqual(parseTableMRUpdatedAtSortState(null), {
    order: 'desc',
    active: false,
  });

  const firstToggle = toggleTableMRUpdatedAtSortState(parseTableMRUpdatedAtSortState(null));
  assert.deepEqual(firstToggle, {
    order: 'asc',
    active: true,
  });
  assert.equal(serializeTableMRUpdatedAtSortState(firstToggle), 'asc');

  const secondToggle = toggleTableMRUpdatedAtSortState(firstToggle);
  assert.deepEqual(secondToggle, {
    order: 'desc',
    active: true,
  });
  assert.equal(serializeTableMRUpdatedAtSortState(secondToggle), 'desc');
});

test('filterTableMRRows keeps author and approval status filters independent', () => {
  assert.deepEqual(
    filterTableMRRows(rows, {
      author: ['Lee'],
      approvalStatus: [],
    }).map((row) => row.id),
    [102],
  );

  assert.deepEqual(
    filterTableMRRows(rows, {
      author: [],
      approvalStatus: ['changes_requested'],
    }).map((row) => row.id),
    [103],
  );

  assert.deepEqual(
    filterTableMRRows(rows, {
      author: ['Kim', 'Park'],
      approvalStatus: ['pending'],
    }).map((row) => row.id),
    [101],
  );
});
