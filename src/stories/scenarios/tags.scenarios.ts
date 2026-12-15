import type { TagsScreenActions } from '@/components/tags/tags-screen/actions';
import { mockTagsScreenData } from '@/components/tags/tags-screen/fixture';
import type { TagsScreenData } from '@/components/tags/tags-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: TagsScreenActions = {
  onSelectTag: () => {},
  onCreateTag: async () => {},
  onDeleteTag: async () => {},
};

const emptyData: TagsScreenData = {
  ...mockTagsScreenData,
  items: [],
};

export const tagsScenarios = {
  happyPath: {
    data: mockTagsScreenData,
    actions: baseActions,
  },
  createModalTypeSwitch: {
    data: mockTagsScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: mockTagsScreenData,
    actions: createScenarioActions(baseActions, {
      onCreateTag: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Tag 생성에 실패했습니다.',
      }),
      onDeleteTag: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Tag 삭제에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockTagsScreenData,
    actions: createScenarioActions(baseActions, {
      onCreateTag: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onDeleteTag: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
