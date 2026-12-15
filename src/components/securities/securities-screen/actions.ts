import type { SecurityPipelineRunPayload, SecurityScanType } from './types';

export type SecuritiesScreenActions = {
  onBranchChange: (branch: string) => Promise<void> | void;
  onRunSecurityPipeline: (payload: SecurityPipelineRunPayload) => Promise<void> | void;
  onScanTypeChange: (scanType: SecurityScanType) => Promise<void> | void;
  onSearchChange: (keyword: string) => Promise<void> | void;
  onSelectExecution: (executionId: string) => Promise<void> | void;
  onSelectPipelineBuild: (executionId: string, pipelineBuildId: string) => Promise<void> | void;
  onLoadMore: () => Promise<void> | void;
  onRetry: () => Promise<void> | void;
};

export const createSecuritiesScreenActions = (
  overrides: Partial<SecuritiesScreenActions> = {}
): SecuritiesScreenActions => ({
  onBranchChange: async () => {},
  onRunSecurityPipeline: async () => {},
  onScanTypeChange: async () => {},
  onSearchChange: async () => {},
  onSelectExecution: async () => {},
  onSelectPipelineBuild: async () => {},
  onLoadMore: async () => {},
  onRetry: async () => {},
  ...overrides,
});
