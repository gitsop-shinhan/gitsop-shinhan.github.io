import type { RepositoryInternalIntegrationPanelProps } from '@/components/common/repository-internal-integration-panel';

const noop = () => {};

export const repositoryInternalIntegrationPanelScenarios: {
  happyPath: RepositoryInternalIntegrationPanelProps;
  emptyResult: RepositoryInternalIntegrationPanelProps;
  error: RepositoryInternalIntegrationPanelProps;
  slowNetwork: RepositoryInternalIntegrationPanelProps;
} = {
  happyPath: {
    data: {
      panelTitle: 'Git 저장소에서 사용할 API',
      panelDescription: 'API를 선택하면 Git 저장소 멤버가 해당 API를 사용할 수 있습니다.',
      apiItems: [
        { key: 'aiAssistants', label: 'Tech AI', checked: true, tooltip: 'Tech AI 연동 상태를 확인합니다.' },
        { key: 'rinoSec', label: '지키리노', checked: false, tooltip: '지키리노 연동 상태를 확인합니다.' },
        { key: 'mattermost', label: 'Mattermost', checked: true, tooltip: 'Mattermost 채널을 연동합니다.' },
        { key: 'bxmCheck', label: 'BXM', checked: false, tooltip: 'BXM 연동 상태를 확인합니다.' },
        { key: 'checkOS', label: 'checkOS', checked: false },
      ],
      mattermost: {
        apiKey: 'mattermost',
        channelTypeLabel: '채널 유형',
        channelIdLabel: 'Mattermost 채널 ID',
        channelTypePlaceholder: '유형 선택',
        channelIdPlaceholder: 'channel-id',
        channelTypeOptions: [
          { value: 'user', label: '개인' },
          { value: 'channel', label: '팀' },
        ],
        rows: [
          {
            id: 'row-1',
            channelType: 'channel',
            channelId: 'solgit-dev',
            helperText: '채널 정보를 확인할 수 있습니다.',
            helperTone: 'secondary',
            lookupButtonLabel: '변경',
            fieldsDisabled: true,
            statusIcon: 'success',
          },
          {
            id: 'row-2',
            channelType: 'user',
            channelId: 'solgit-alert',
            helperText: '채널 정보를 확인해 주세요.',
            helperTone: 'secondary',
            lookupButtonLabel: '조회',
          },
        ],
        addChannelButtonLabel: '채널 추가',
      },
    },
    actions: {
      onApiToggle: noop,
      onMattermostChannelTypeChange: noop,
      onMattermostChannelIdChange: noop,
      onMattermostLookup: noop,
      onAddMattermostChannel: noop,
    },
  },
  emptyResult: {
    data: {
      panelTitle: 'Git 저장소에서 사용할 API',
      panelDescription: '현재 선택 가능한 연동 API가 없습니다.',
      apiItems: [],
    },
    actions: {},
  },
  error: {
    data: {
      panelTitle: 'Git 저장소에서 사용할 API',
      panelDescription: '입력 오류 상태를 확인합니다.',
      apiItems: [
        { key: 'mattermost', label: 'Mattermost', checked: true, tooltip: 'Mattermost 채널을 연동합니다.' },
      ],
      mattermost: {
        apiKey: 'mattermost',
        channelTypeLabel: '채널 유형',
        channelIdLabel: 'Mattermost 채널 ID',
        channelTypePlaceholder: '유형 선택',
        channelIdPlaceholder: 'channel-id',
        channelTypeOptions: [
          { value: 'user', label: '개인' },
          { value: 'channel', label: '팀' },
        ],
        rows: [
          {
            id: 'row-1',
            channelId: '',
            channelTypeInvalid: true,
            channelTypeHelperText: '채널 유형을 선택해 주세요.',
            channelTypeHelperTone: 'danger',
            helperText: '채널 유형을 먼저 선택해 주세요.',
            helperTone: 'danger',
            lookupButtonLabel: '조회',
          },
          {
            id: 'row-2',
            channelType: 'channel',
            channelId: '',
            channelIdInvalid: true,
            helperText: '채널 ID를 입력해 주세요.',
            helperTone: 'danger',
            lookupButtonLabel: '조회',
            statusIcon: 'error',
          },
        ],
        addChannelButtonLabel: '채널 추가',
      },
    },
    actions: {
      onApiToggle: noop,
      onMattermostChannelTypeChange: noop,
      onMattermostChannelIdChange: noop,
      onMattermostLookup: noop,
      onAddMattermostChannel: noop,
    },
  },
  slowNetwork: {
    data: {
      panelTitle: 'Git 저장소에서 사용할 API',
      panelDescription: '조회 중 상태를 확인합니다.',
      apiItems: [
        { key: 'mattermost', label: 'Mattermost', checked: true, tooltip: 'Mattermost 채널을 연동합니다.' },
      ],
      mattermost: {
        apiKey: 'mattermost',
        channelTypeLabel: '채널 유형',
        channelIdLabel: 'Mattermost 채널 ID',
        channelTypePlaceholder: '유형 선택',
        channelIdPlaceholder: 'channel-id',
        channelTypeOptions: [
          { value: 'user', label: '개인' },
          { value: 'channel', label: '팀' },
        ],
        rows: [
          {
            id: 'row-1',
            channelType: 'channel',
            channelId: 'solgit-notice',
            helperText: '채널 정보를 확인 중입니다.',
            helperTone: 'secondary',
            lookupButtonLabel: '조회',
            lookupLoading: true,
            lookupDisabled: true,
            fieldsDisabled: true,
          },
        ],
        addChannelButtonLabel: '채널 추가',
      },
    },
    actions: {
      onApiToggle: noop,
      onMattermostChannelTypeChange: noop,
      onMattermostChannelIdChange: noop,
      onMattermostLookup: noop,
      onAddMattermostChannel: noop,
    },
  },
};
