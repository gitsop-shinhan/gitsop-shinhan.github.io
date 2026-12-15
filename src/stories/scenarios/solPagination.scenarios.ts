import type { SolPaginationProps } from '@/components/common/sol-pagination';

type SolPaginationScenario = SolPaginationProps;

const noop = () => {};

export const solPaginationScenarios: {
  happyPath: SolPaginationScenario;
  emptyResult: SolPaginationScenario;
  error: SolPaginationScenario;
  tailWindow: SolPaginationScenario;
} = {
  happyPath: {
    current: 6,
    pageSize: 10,
    total: 100,
    onChange: noop,
  },
  emptyResult: {
    current: 1,
    pageSize: 10,
    total: 0,
    onChange: noop,
    hideOnSinglePage: false,
  },
  error: {
    current: 5,
    pageSize: 10,
    total: 100,
    onChange: noop,
    disabled: true,
  },
  tailWindow: {
    current: 7,
    pageSize: 10,
    total: 70,
    onChange: noop,
  },
};
