import type { ListMRItemData, MRTableRow } from '@/types/merge-request';
import type { TableMRFilters } from '@/lib/merge-requests/table-mr-controls';

export const MY_MR_TAB_KEYS = ['rejected', 'pendingApproval', 'mergeable', 'approvalNeeded'] as const;
export const MR_LIST_TAB_KEYS = ['open', 'merged', 'closed', 'all'] as const;
export const MR_RANGE_KEYS = ['1m', '3m', '6m', '1y'] as const;

export type MyMRTabKey = typeof MY_MR_TAB_KEYS[number];
export type MRListTabKey = typeof MR_LIST_TAB_KEYS[number];
export type MRRangeKey = typeof MR_RANGE_KEYS[number];
export type OrganizationMergeRequestsVariant = 'merge-requests' | 'deployments';

export type OrganizationMergeRequestsScreenData = {
  variant: OrganizationMergeRequestsVariant;
  breadcrumbLabel: string;
  pageTitle: string;
  myMRTab: MyMRTabKey;
  mrListTab: MRListTabKey;
  range: MRRangeKey;
  myMRList: ListMRItemData[];
  myMRLoading: boolean;
  mrListLoading: boolean;
  mrListEnrichLoading: boolean;
  mrListEnrichPercent: number;
  paginatedTableData: MRTableRow[];
  updatedAtSortOrder: 'desc' | 'asc';
  updatedAtSortActive: boolean;
  tableFilters: TableMRFilters;
  myMRCounts: Record<MyMRTabKey, number>;
  mrListCounts: Record<MRListTabKey, number>;
  searchKeyword: string;
  mrListPage: number;
  mrListPageSize: number;
  mrListTotalCount: number;
};
