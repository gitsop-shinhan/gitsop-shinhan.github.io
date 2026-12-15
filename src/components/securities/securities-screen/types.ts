import type { RawRecord } from '@/lib/normalizers/primitive';

export type SecurityScanType = 'sast' | 'opensource' | 'dast' | 'container';
export type SecuritiesEmptyStateVariant = 'boxed' | 'plain' | 'repositoryPrompt';

export type SecurityPipelineRunPayload = {
  branch: string;
  deployCode: string;
  imageTag: string;
};

export type SecurityPipelineRunInitialValues = {
  branch?: string;
  deployCode?: string;
  imageTag?: string;
};

export type SecurityLevel =
  | 'critical'
  | 'veryHigh'
  | 'high'
  | 'medium'
  | 'low'
  | 'veryLow';

export type SecuritySeverityShape = 'triangle' | 'circle';

export type SecurityOverviewItem = {
  level: SecurityLevel;
  label: string;
  count: number;
  color: string;
  shape: SecuritySeverityShape;
};

export type SecurityExecutionRow = {
  id: string;
  executionId: string;
  deployCode: string;
  detectedAt: string;
  status: 'passed' | 'failed';
  severityCounts: Record<SecurityLevel, number>;
  pipelineBuildId?: string;
  pipelineDetail?: RawRecord;
  isPipelineLoading?: boolean;
  branchName: string;
  repositoryName?: string;
};

export type SecuritiesScreenData = {
  title?: string;
  showBranchSelect?: boolean;
  showRunSecurityPipelineButton?: boolean;
  showScanTypeTabs?: boolean;
  showSearchInput?: boolean;
  searchKeyword?: string;
  searchPlaceholder?: string;
  showRepositoryColumn?: boolean;
  repositoryColumnTitle?: string;
  branchOptions: string[];
  selectedBranch?: string;
  runSecurityPipelineInitialValues?: SecurityPipelineRunInitialValues;
  activeScanType?: SecurityScanType;
  overview: SecurityOverviewItem[];
  rows: SecurityExecutionRow[];
  emptyDescription?: string;
  emptyPromptDescription?: string;
  emptyStateVariant?: SecuritiesEmptyStateVariant;
  errorMessage?: string;
  isLoading?: boolean;
  isLoadingMore?: boolean;
  hasMore?: boolean;
};
