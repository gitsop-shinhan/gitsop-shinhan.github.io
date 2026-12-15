import type {
  ShiTag_LabelsProps,
  ShiTagLabelProps,
} from '@/components/common/shi-tag/labels';

type ShiTagLabelsScenario = {
  branchPair: ShiTag_LabelsProps;
  singleLabels: ShiTagLabelProps[];
};

const noop = () => {};

const baseLabels: ShiTagLabelProps[] = [
  { type: 'commit', value: '7e14d754' },
  { type: 'tag', value: 'v1.1.0' },
  { type: 'branch_single', value: 'feature/payment-checkout' },
  { type: 'pipeline', value: '보안 Pipeline #3', showIcon: false },
  { type: 'mr', value: '908264' },
];

export const shiTagLabelsScenarios: {
  happyPath: ShiTagLabelsScenario;
  emptyResult: ShiTagLabelsScenario;
  error: ShiTagLabelsScenario;
  slowNetwork: ShiTagLabelsScenario;
} = {
  happyPath: {
    branchPair: {
      sourceBranch: 'feature/mr-dashboard-approval-rule-alignment',
      targetBranch: 'release/2026-q1-stabilization',
      onSourceClick: noop,
      onTargetClick: noop,
    },
    singleLabels: baseLabels,
  },
  emptyResult: {
    branchPair: {
      sourceBranch: '',
      targetBranch: '',
      sourceMaxWidth: 180,
      targetMaxWidth: 180,
    },
    singleLabels: baseLabels.map((label) => ({ ...label, value: '' })),
  },
  error: {
    branchPair: {
      sourceBranch: 'undefined-branch-name',
      targetBranch: '',
      onSourceClick: noop,
      sourceMaxWidth: 160,
      targetMaxWidth: 160,
    },
    singleLabels: [
      { type: 'commit', value: '' },
      { type: 'tag', value: 'invalid-tag-name-format-that-is-too-long-to-fit-in-a-small-cell' },
      { type: 'branch_single', value: 'feature/this-is-a-very-long-branch-name-for-overflow-test', showIcon: false },
      { type: 'pipeline', value: '보안 Pipeline #314159265', showIcon: false },
      { type: 'mr', value: '' },
    ],
  },
  slowNetwork: {
    branchPair: {
      sourceBranch: 'feature/checkout',
      targetBranch: 'main',
      onSourceClick: noop,
      onTargetClick: noop,
      sourceMaxWidth: 180,
      targetMaxWidth: 180,
    },
    singleLabels: baseLabels,
  },
};
