import React from 'react';
import OrganizationSastRepositorySearchControl from '@/app/og/[organizationCode]/securities/[scanType]/_components/OrganizationSastRepositorySearchControl';
import type { SecuritiesScreenActions } from '@/components/securities/securities-screen/actions';
import {
  mockSecuritiesScreenData,
  mockSecuritiesScreenErrorData,
  mockSecuritiesScreenHappyData,
  mockSecuritiesScreenRepositoryPromptData,
} from '@/components/securities/securities-screen/fixture';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';
import { groupSearchDropdownScenarios } from './groupSearchDropdown.scenarios';

const baseActions: SecuritiesScreenActions = {
  onBranchChange: async () => {},
  onRunSecurityPipeline: async () => {},
  onScanTypeChange: async () => {},
  onSearchChange: async () => {},
  onSelectExecution: async () => {},
  onSelectPipelineBuild: async () => {},
  onLoadMore: async () => {},
  onRetry: async () => {},
};

export const securitiesScenarios = {
  happyPath: {
    data: mockSecuritiesScreenHappyData,
    actions: baseActions,
  },
  organizationView: {
    data: {
      ...mockSecuritiesScreenHappyData,
      title: 'SAST',
      showRunSecurityPipelineButton: false,
      showScanTypeTabs: false,
      showSearchInput: true,
      showRepositoryColumn: true,
      emptyStateVariant: 'boxed' as const,
      searchKeyword: '',
      rows: mockSecuritiesScreenHappyData.rows.map((row, index) => ({
        ...row,
        repositoryName: index % 2 === 0 ? 'aic-bpt-frontend-com' : 'payments-api-gateway',
      })),
    },
    actions: baseActions,
    customSearchControl: React.createElement(OrganizationSastRepositorySearchControl, {
      actions: groupSearchDropdownScenarios.selectorMode.actions,
    }),
  },
  emptyResult: {
    data: mockSecuritiesScreenData,
    actions: baseActions,
  },
  boxedEmptyResult: {
    data: {
      ...mockSecuritiesScreenData,
      showScanTypeTabs: false,
      emptyStateVariant: 'boxed' as const,
    },
    actions: baseActions,
  },
  repositoryUnselected: {
    data: mockSecuritiesScreenRepositoryPromptData,
    actions: baseActions,
    customSearchControl: React.createElement(OrganizationSastRepositorySearchControl, {
      actions: groupSearchDropdownScenarios.emptyResult.actions,
    }),
  },
  error: {
    data: mockSecuritiesScreenErrorData,
    actions: createScenarioActions(baseActions, {
      onRunSecurityPipeline: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '보안 Pipeline 실행 요청에 실패했습니다.',
      }),
      onRetry: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '취약점 정보를 다시 불러오지 못했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockSecuritiesScreenHappyData,
    actions: createScenarioActions(baseActions, {
      onBranchChange: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onRunSecurityPipeline: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onScanTypeChange: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onSearchChange: withNetworkSim(async () => {}, { delayMs: 600 }),
    }),
  },
};
