import type { MRTableRow } from '@/types/merge-request';

export type TableMRActions = {
  onSelectRow?: (id: number) => void;
  onSelectPipeline?: (row: MRTableRow) => void;
  onSelectJikirino?: (row: MRTableRow) => void;
};

export const createTableMRActions = (
  overrides: Partial<TableMRActions> = {},
): TableMRActions => ({
  onSelectRow: undefined,
  onSelectPipeline: undefined,
  onSelectJikirino: undefined,
  ...overrides,
});
