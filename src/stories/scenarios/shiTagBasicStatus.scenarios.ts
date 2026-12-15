import type { ShiTagBasicStatusProps } from '@/components/common/shi-tag/basic-status';

type ShiTagBasicStatusScenario = {
  items: ShiTagBasicStatusProps[];
  itemMaxWidth?: number;
};

export const shiTagBasicStatusScenarios: {
  happyPath: ShiTagBasicStatusScenario;
  emptyResult: ShiTagBasicStatusScenario;
  error: ShiTagBasicStatusScenario;
} = {
  happyPath: {
    items: [
      { tone: 'blue', value: 'badge' },
      { tone: 'yellow', value: 'badge' },
      { tone: 'red', value: 'badge' },
      { tone: 'green', value: 'badge' },
      { tone: 'neutral', value: 'badge' },
      { tone: 'darkneutral', value: 'badge' },
    ],
  },
  emptyResult: {
    items: [
      { tone: 'blue', value: '' },
      { tone: 'yellow', value: '' },
      { tone: 'red', value: '' },
      { tone: 'green', value: '' },
      { tone: 'neutral', value: '' },
      { tone: 'darkneutral', value: '' },
    ],
  },
  error: {
    itemMaxWidth: 96,
    items: [
      { tone: 'blue', value: 'this-is-a-very-long-status-label-for-overflow' },
      { tone: 'yellow', value: 'this-is-a-very-long-status-label-for-overflow' },
      { tone: 'red', value: 'this-is-a-very-long-status-label-for-overflow' },
      { tone: 'green', value: 'this-is-a-very-long-status-label-for-overflow' },
      { tone: 'neutral', value: 'this-is-a-very-long-status-label-for-overflow' },
      { tone: 'darkneutral', value: 'this-is-a-very-long-status-label-for-overflow' },
    ],
  },
};
