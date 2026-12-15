import type { MergeRequestStatus } from '@/types/merge-request';

type MergeRequestStatusTagScenario = {
  items: MergeRequestStatus[];
};

export const mergeRequestStatusTagScenarios: {
  happyPath: MergeRequestStatusTagScenario;
  emptyResult: MergeRequestStatusTagScenario;
  error: MergeRequestStatusTagScenario;
} = {
  happyPath: {
    items: ['open', 'merged', 'closed', 'draft'],
  },
  emptyResult: {
    items: ['unknown'],
  },
  error: {
    items: ['closed', 'unknown'],
  },
};
