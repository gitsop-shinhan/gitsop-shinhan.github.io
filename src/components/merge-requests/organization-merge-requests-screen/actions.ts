import type { MRTableRow } from '@/types/merge-request';
import type { MyMRTabKey, MRListTabKey, MRRangeKey } from './types';
import type { TableMRFilters } from '@/lib/merge-requests/table-mr-controls';

export type OrganizationMergeRequestsScreenActions = {
  onSelectMR: (id: number) => void;
  onSelectPipeline: (row: MRTableRow) => void;
  onSelectJikirino: (row: MRTableRow) => void;
  onClickMyMRButton: (id: number) => Promise<void> | void;
  onChangeMyMRTab: (tab: MyMRTabKey) => void;
  onChangeMRListTab: (tab: MRListTabKey) => void;
  onChangeRange: (range: MRRangeKey) => void;
  onChangeSearchKeyword: (keyword: string) => void;
  onChangeMRListPage: (page: number) => void;
  onToggleUpdatedAtSort: () => void;
  onChangeTableFilters: (filters: TableMRFilters) => void;
};

export const createOrganizationMergeRequestsScreenActions = (
  overrides: Partial<OrganizationMergeRequestsScreenActions> = {},
): OrganizationMergeRequestsScreenActions => ({
  onSelectMR: () => {},
  onSelectPipeline: () => {},
  onSelectJikirino: () => {},
  onClickMyMRButton: async () => {},
  onChangeMyMRTab: () => {},
  onChangeMRListTab: () => {},
  onChangeRange: () => {},
  onChangeSearchKeyword: () => {},
  onChangeMRListPage: () => {},
  onToggleUpdatedAtSort: () => {},
  onChangeTableFilters: () => {},
  ...overrides,
});
