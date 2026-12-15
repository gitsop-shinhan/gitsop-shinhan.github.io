import type { SecurityExecutionScreenActions } from '@/components/securities/security-execution-screen/actions';
import {
  mockSecurityExecutionScreenApprovedData,
  mockSecurityExecutionScreenData,
  mockSecurityExecutionScreenDetailData,
  mockSecurityExecutionScreenDraftCommentData,
  mockSecurityExecutionScreenErrorData,
  mockSecurityExecutionScreenHappyData,
  mockSecurityExecutionScreenNoPipelineData,
  mockSecurityExecutionScreenReadonlyCommentData,
} from '@/components/securities/security-execution-screen/fixture';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: SecurityExecutionScreenActions = {
  onBack: async () => {},
  onSelectVulnerability: async () => {},
  onOpenPipeline: async () => {},
  onDownload: async () => {},
  onLoadCommentState: async () => ({ mode: 'create', comment: '' }),
  onSubmitComment: async () => {},
  onLoadMore: async () => {},
  onRetry: async () => {},
};

export const securityExecutionScenarios = {
  happyPath: {
    data: mockSecurityExecutionScreenHappyData,
    actions: baseActions,
  },
  emptyResult: {
    data: mockSecurityExecutionScreenData,
    actions: baseActions,
  },
  error: {
    data: mockSecurityExecutionScreenErrorData,
    actions: createScenarioActions(baseActions, {
      onRetry: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '취약점 상세 정보를 다시 불러오지 못했습니다.',
      }),
    }),
  },
  approved: {
    data: mockSecurityExecutionScreenApprovedData,
    actions: createScenarioActions(baseActions, {
      onLoadCommentState: async () => ({
        mode: 'readonly',
        comment: '',
        author: {
          userName: '-',
        },
      }),
    }),
  },
  approvedWithComment: {
    data: mockSecurityExecutionScreenReadonlyCommentData,
    actions: createScenarioActions(baseActions, {
      onLoadCommentState: async () => ({
        mode: 'readonly',
        comment: '보안 점검 의견을 작성합니다.',
        author: {
          userId: 'author-1',
          userName: '김신한',
        },
      }),
    }),
  },
  noPipeline: {
    data: mockSecurityExecutionScreenNoPipelineData,
    actions: baseActions,
  },
  detail: {
    data: mockSecurityExecutionScreenDetailData,
    actions: baseActions,
  },
  createPrefilled: {
    data: mockSecurityExecutionScreenDraftCommentData,
    actions: createScenarioActions(baseActions, {
      onLoadCommentState: async () => ({
        mode: 'create',
        comment: '보안 점검 의견을 작성합니다.',
      }),
    }),
  },
  create: {
    data: mockSecurityExecutionScreenHappyData,
    actions: createScenarioActions(baseActions, {
      onLoadCommentState: async () => ({
        mode: 'create',
        comment: '',
      }),
    }),
  },
  saveError: {
    data: mockSecurityExecutionScreenDraftCommentData,
    actions: createScenarioActions(baseActions, {
      onLoadCommentState: async () => ({
        mode: 'create',
        comment: '보안 점검 의견을 작성합니다.',
      }),
      onSubmitComment: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '의견 저장에 실패했습니다.',
      }),
    }),
  },
};
