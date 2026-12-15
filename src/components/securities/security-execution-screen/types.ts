import type { SecurityLevel, SecurityOverviewItem } from '../securities-screen/types';
import type { PipelineListStatus } from '@/components/pipelines/pipeline-list-screen/types';

export type SecurityExecutionStatus = 'passed' | 'failed';

export type SecurityExecutionVulnerabilityRow = {
  vulnDataId: string;
  detectedAt: string;
  severityText: string;
  title: string;
  checkerType: string;
  fileName: string;
  functionName: string;
  language: string;
  line: string;
  tool: string;
};

export type SecurityExecutionVulnerabilityDetail = {
  vulnDataId: string;
  title: string;
  detectedAt: string;
  severityText: string;
  id: string;
  type: string;
  language: string;
  reference: string;
  checkerType: string;
  checkerKey: string;
  checkerDescription: string;
  line: string;
  fileName: string;
  functionName: string;
  path: string;
  sourceCode: string;
  asFlag: string;
  issueComment: string;
  issueStatus: string;
  assignee: string;
};

export type SecurityExecutionSummary = {
  secId: string;
  executionId: string;
  deployCode: string;
  detectedAt: string;
  status: SecurityExecutionStatus;
  approveCheck?: boolean;
  branchName: string;
  pipelineBuildId?: string;
  pipelineStatus?: PipelineListStatus;
  severityCounts: Record<SecurityLevel, number>;
  severityMeta: SecurityOverviewItem[];
  commentText?: string;
  commentAuthorUserId?: string;
  commentAuthorName?: string;
  commentAuthorProfile?: string;
};

export type SecurityExecutionScreenData = {
  summary: SecurityExecutionSummary;
  vulnerabilities: SecurityExecutionVulnerabilityRow[];
  visibleVulnerabilities: SecurityExecutionVulnerabilityRow[];
  selectedVulnerability: SecurityExecutionVulnerabilityDetail | null;
  hasMore: boolean;
  isLoading?: boolean;
  isLoadingMore?: boolean;
  errorMessage?: string;
  emptyDescription?: string;
};
