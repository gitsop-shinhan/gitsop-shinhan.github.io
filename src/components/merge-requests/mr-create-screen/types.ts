import type { TaskMilestoneStatus } from '@/lib/merge-requests/task-milestone-status';

export type MRCreatePipelineStatus =
  | 'passed'
  | 'failed'
  | 'running'
  | 'pending'
  | 'canceled'
  | 'no_pipeline';

export type MRCreateCommitSummary = {
  title: string;
  authorName: string;
  authorAvatarUrl?: string;
  authoredAt?: string;
  sha?: string;
  shortSha?: string;
  tag?: string;
  changedFilesCount?: number;
  pipelineStatus?: MRCreatePipelineStatus;
};

export type MRCreateBranchOption = {
  value: string;
  label: string;
  disabled?: boolean;
  commit?: MRCreateCommitSummary;
};

export type MRCreateSelectOption = {
  value: string;
  label: string;
  tagLabel?: string;
  disabled?: boolean;
};

export type MRCreatePluginOption = {
  id: string;
  name: string;
  descriptionKey?: string;
  warningKey?: string;
  disabled?: boolean;
  defaultEnabled?: boolean;
};

export type MRCreateTaskMilestoneDetail = {
  milestoneId: number;
  name: string;
  status: TaskMilestoneStatus;
  progressPercent: number;
  startDate: string;
  endDate: string;
  overdueDays?: number;
};

export type MRCreateTaskOption = {
  value: string;
  label: string;
  taskCode: string;
  taskId: number;
  projectId: number;
  projectLabel: string;
  searchText?: string;
  milestone?: MRCreateTaskMilestoneDetail;
};

export type MRCreateTaskProjectOption = {
  value: string;
  label: string;
  projectId: number;
};

export type MRCreateBranchPairRuleCode =
  | 'no_changes'
  | 'already_exists'
  | 'protected_source'
  | 'sync_failed';

export type MRCreateBranchPairRule = {
  sourceBranch: string;
  targetBranch: string;
  code: MRCreateBranchPairRuleCode;
  message: string;
};

export type MRCreateRepositoryInfo = {
  id: string;
  name: string;
  path?: string;
  createdAt?: string;
  branchCount?: number;
  mergeRequestCount?: number;
  issueCount?: number;
  favorite?: boolean;
};

export type MRCreateFormValues = {
  sourceBranch: string;
  targetBranch: string;
  title: string;
  description: string;
  approverIds: string[];
  taskValue?: string;
  deleteSourceBranch: boolean;
  isDraft: boolean;
  enabledPluginIds: string[];
};

export type MRCreateScreenData = {
  repository?: MRCreateRepositoryInfo;
  repositoryErrorMessage?: string;
  sourceBranches: MRCreateBranchOption[];
  targetBranches: MRCreateBranchOption[];
  reviewerOptions: MRCreateSelectOption[];
  taskOptions: MRCreateTaskOption[];
  isTaskOptionsLoading?: boolean;
  pluginOptions: MRCreatePluginOption[];
  branchPairRules?: MRCreateBranchPairRule[];
  titleMinLength?: number;
  titleMaxLength?: number;
  initialValues?: Partial<MRCreateFormValues>;
};
