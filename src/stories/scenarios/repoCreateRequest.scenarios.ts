import type { RepoCreateRequestScreenData } from '@/components/groups/repo-create-request-screen/types';
import {
  createRepoCreateRequestScreenActions,
  type RepoCreateRequestScreenActions,
} from '@/components/groups/repo-create-request-screen/actions';
import { RepoCreateSubmitError } from '@/components/groups/repo-create-request-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseData: RepoCreateRequestScreenData = {
  initialValues: {
    rootGroup: 'root',
    subGroup: 'sub',
    projectName: 'repository',
  },
  initialPluginState: {
    etcSettingsEnabled: true,
    selectedEtcApis: ['aiAssistants', 'rinoSec', 'mattermost', 'bxmCheck'],
    mattermostChannels: [
      {
        channelType: 'channel',
        channelId: 'channel-123456',
        verified: true,
      },
    ],
  },
  rootGroupOptions: [
    { value: 'root', label: 'root' },
    { value: 'core', label: 'core' },
  ],
  subGroupOptions: [
    { value: 'sub', label: 'sub' },
    { value: 'platform', label: 'platform' },
  ],
  languageOptions: [
    { value: 'Java', label: 'Java' },
    { value: 'Node', label: 'Node' },
  ],
  versionOptions: [
    { value: '17', label: '17' },
    { value: '21', label: '21' },
  ],
  frameworkOptions: [
    { value: 'Spring Boot', label: 'Spring Boot' },
    { value: 'NestJS', label: 'NestJS' },
  ],
  buildToolOptions: [
    { value: 'Gradle', label: 'Gradle' },
    { value: 'Maven', label: 'Maven' },
  ],
  deployEnvOptions: [
    { value: 'container', label: 'Container' },
    { value: 'onprem', label: 'OnPremis' },
  ],
  registryOptions: [
    { value: '172.23.192.140:5000', label: '172.23.192.140:5000' },
    { value: 'CIPRepo', label: 'CIPRepo' },
  ],
  clusterOptions: [
    { value: 'nav', label: 'nav' },
    { value: 'ciq', label: 'ciq' },
  ],
  cicdToolOptions: [
    { value: 'CT0010', label: 'Jenkins' },
    { value: 'CT0030', label: 'GitLab Runner' },
  ],
  jenkinsHostOptions: [
    { value: 'jenkins-dev-01', label: 'jenkins-dev-01' },
  ],
  gitlabHostOptions: [
    { value: 'gitlab-host-01', label: 'gitlab-host-01' },
  ],
  etcApiItems: [
    { value: 'aiAssistants', label: 'Tech AI' },
    { value: 'rinoSec', label: '지키리노' },
    { value: 'mattermost', label: 'Mattermost' },
    { value: 'bxmCheck', label: 'BXM' },
  ],
};

const baseActions: RepoCreateRequestScreenActions = createRepoCreateRequestScreenActions({
  onCancel: async () => {},
  onSubmit: async () => {},
  onMattermostLookup: async () => true,
});

export const repoCreateRequestScenarios = {
  happyPath: {
    data: baseData,
    actions: baseActions,
  },
  projectSettingsRequired: {
    data: baseData,
    actions: baseActions,
  },
  emptyResult: {
    data: {
      ...baseData,
      initialPluginState: {
        etcSettingsEnabled: true,
        selectedEtcApis: [],
        mattermostChannels: [],
      },
      subGroupOptions: [],
      versionOptions: [],
      frameworkOptions: [],
      buildToolOptions: [],
      registryOptions: [],
      clusterOptions: [],
      jenkinsHostOptions: [],
      gitlabHostOptions: [],
    },
    actions: baseActions,
  },
  error: {
    data: {
      ...baseData,
      errorMessage: '저장소 생성 화면 정보를 불러오지 못했습니다.',
    },
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '저장소 생성 요청에 실패했습니다.',
      }),
    }),
  },
  duplicateNameError: {
    data: baseData,
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => {
        throw new RepoCreateSubmitError(
          'repository_name_duplicate',
          '동일한 저장소명이 이미 존재합니다. 프로젝트 이름을 변경해 주세요.',
        );
      }, {
        shouldError: true,
        errorMessage: '동일한 저장소명이 이미 존재합니다. 프로젝트 이름을 변경해 주세요.',
      }),
    }),
  },
  slowNetwork: {
    data: {
      ...baseData,
      isEtcApiLoading: true,
      isCicdToolLoading: true,
    },
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
