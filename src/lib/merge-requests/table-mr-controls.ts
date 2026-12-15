import type { ApprovalStatus, MRTableRow } from '@/types/merge-request';

export type TableMRFilters = {
  author: string[];
  approvalStatus: ApprovalStatus[];
};

export type TableMRUpdatedAtSortOrder = 'desc' | 'asc';
export type TableMRUpdatedAtSortState = {
  order: TableMRUpdatedAtSortOrder;
  active: boolean;
};

export type SortableMRTableRow = MRTableRow & {
  updatedAtTimestamp: number;
};

export const FIXED_TABLE_MR_APPROVAL_FILTER_STATUSES = [
  'pending',
  'approved',
  'changes_requested',
] as const satisfies readonly ApprovalStatus[];

const FIXED_TABLE_MR_APPROVAL_FILTER_I18N_KEYS: Record<
  typeof FIXED_TABLE_MR_APPROVAL_FILTER_STATUSES[number],
  string
> = {
  pending: 'status.pending',
  approved: 'status.approved',
  changes_requested: 'status.changesRequested',
};

export function buildFixedTableMRApprovalFilterOptions(
  translate: (key: string) => string,
) {
  return FIXED_TABLE_MR_APPROVAL_FILTER_STATUSES.map((status) => ({
    value: status,
    label: translate(FIXED_TABLE_MR_APPROVAL_FILTER_I18N_KEYS[status]),
  }));
}

export function sortTableMRRowsByUpdatedAt<T extends SortableMRTableRow>(
  rows: T[],
  sortOrder: TableMRUpdatedAtSortOrder,
) {
  return [...rows].sort((left, right) => {
    const diff = sortOrder === 'desc'
      ? right.updatedAtTimestamp - left.updatedAtTimestamp
      : left.updatedAtTimestamp - right.updatedAtTimestamp;

    if (diff !== 0) {
      return diff;
    }

    return sortOrder === 'desc'
      ? right.id - left.id
      : left.id - right.id;
  });
}

export function parseTableMRUpdatedAtSortState(
  value?: string | null,
): TableMRUpdatedAtSortState {
  if (value === 'asc' || value === 'desc') {
    return {
      order: value,
      active: true,
    };
  }

  return {
    order: 'desc',
    active: false,
  };
}

export function toggleTableMRUpdatedAtSortState(
  currentState: TableMRUpdatedAtSortState,
): TableMRUpdatedAtSortState {
  if (!currentState.active) {
    return {
      order: 'asc',
      active: true,
    };
  }

  return {
    order: currentState.order === 'asc' ? 'desc' : 'asc',
    active: true,
  };
}

export function serializeTableMRUpdatedAtSortState(
  state: TableMRUpdatedAtSortState,
) {
  return state.active ? state.order : null;
}

export function filterTableMRRows<T extends MRTableRow>(
  rows: T[],
  filters: TableMRFilters,
) {
  return rows.filter((row) => {
    const matchesAuthor = filters.author.length === 0 || filters.author.includes(row.author);
    const matchesApprovalStatus =
      filters.approvalStatus.length === 0 || filters.approvalStatus.includes(row.approvalStatus);

    return matchesAuthor && matchesApprovalStatus;
  });
}
