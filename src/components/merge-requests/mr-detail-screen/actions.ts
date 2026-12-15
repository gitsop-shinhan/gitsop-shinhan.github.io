import type { MergeRequestDetailData } from './types';
import type { ReviewPosition } from '@/types/review';
import type { PipelineListItem } from '@/components/pipelines/pipeline-list-screen/types';
import type { PipelineRetryPayload } from '@/components/pipelines/pipeline-list-screen/actions';
import type { ActivityObjectClickPayload } from '@/components/common/reviews/review-thread-list/types';
import type {
  MRCreateTaskMilestoneDetail,
  MRCreateTaskOption,
  MRCreateTaskProjectOption,
} from '@/components/merge-requests/mr-create-screen/types';

export type MRDetailCommentPayload = {
  text: string;
  threadId?: number | null;
  parentId?: number | null;
  position?: ReviewPosition;
};

export type MRDetailCommentUpdatePayload = {
  reviewId: number;
  type: string;
  text: string;
  position?: ReviewPosition;
};

export type MRDetailLoadPayload = {
  projectId?: number;
  requestId: number;
  mrInfoSeq?: number;
  mergeRequestIid?: string;
  mainCode?: string;
  subCode?: string;
  repoCode?: string;
  // TODO(debug-empty-state): QA 완료 후 debugEmpty 플래그와 함께 제거.
  debugEmptyState?: boolean;
};

export type MRDetailLoadCallbacks = {
  onUpdate?: (data: MergeRequestDetailData) => void;
  onComplete?: (data: MergeRequestDetailData) => void;
  preserveCurrentData?: MergeRequestDetailData;
};

export type MergeRequestDetailActions = {
  onLoadDetail?: (
    payload: MRDetailLoadPayload,
    callbacks?: MRDetailLoadCallbacks
  ) => Promise<MergeRequestDetailData | void>;
  onSearchTaskProjects?: (keyword: string) => Promise<MRCreateTaskProjectOption[]>;
  onSearchTasks?: (params: {
    keyword: string;
    projectId: number;
  }) => Promise<MRCreateTaskOption[]>;
  onResolveTaskMilestone?: (taskValue: string) => Promise<MRCreateTaskMilestoneDetail | null>;
  onAddComment: (payload: MRDetailCommentPayload) => Promise<void>;
  onUpdateComment: (payload: MRDetailCommentUpdatePayload) => Promise<void>;
  onApproveWithComment: (payload: MRDetailCommentPayload) => Promise<void>;
  onRejectWithComment: (payload: MRDetailCommentPayload) => Promise<void>;
  onResolveThread: (threadId: number, resolved: boolean) => Promise<void>;
  onApprove: () => Promise<void>;
  onCancelApproval: () => Promise<void>;
  onNotifyApprovalRequest?: () => Promise<void>;
  onOpenInGitlab: () => void;
  onToggleMrStatus: () => Promise<string | void>;
  onSelectCommit?: (payload: { commitId: string; projectId?: number }) => Promise<void> | void;
  onViewCommitFiles?: (payload: {
    commitId: string;
    branch?: string;
    projectId?: number;
  }) => Promise<void> | void;
  onRebase: () => Promise<void>;
  onMerge: (payload: {
    deleteSourceBranchAfterMerge: boolean;
    squashCommits: boolean;
  }) => Promise<void>;
  onUpdateMergeRequest: (payload: {
    description: string;
    approverIds: string[];
    issueId?: string;
    milestoneId?: string;
    pmsInfo?: MergeRequestDetailData['mr']['pmsInfo'];
    deleteSourceBranchAfterMerge: boolean;
    pluginSettings: Record<string, boolean>;
  }) => Promise<void>;
  onLoadPipelines?: (payload: { projectId: number; sha: string }) => Promise<PipelineListItem[]>;
  onSelectPipeline?: (pipelineIid: string, branchName?: string) => void;
  onSelectJob?: (pipelineIid: string, jobId: string) => void;
  onOpenBranch?: (branchName: string) => void;
  onOpenCommit?: (commitSha: string, branchName?: string) => void;
  onShouldPromptRetryVariables?: (pipelineIid: string) => Promise<boolean>;
  onRetryPipeline?: (payload: PipelineRetryPayload) => Promise<void>;
  onCancelPipeline?: (pipelineIid: string) => Promise<void>;
  onViewSecurityResult?: (payload: { scanType: string; branch: string; deployCode?: string }) => void;
  onActivityObjectClick?: (payload: ActivityObjectClickPayload) => Promise<void> | void;
};

export const createMergeRequestDetailActions = (
  overrides: Partial<MergeRequestDetailActions> = {}
): MergeRequestDetailActions => ({
  onLoadDetail: overrides.onLoadDetail,
  onSearchTaskProjects: overrides.onSearchTaskProjects,
  onSearchTasks: overrides.onSearchTasks,
  onResolveTaskMilestone: overrides.onResolveTaskMilestone,
  onAddComment: async () => {},
  onUpdateComment: async () => {},
  onApproveWithComment: async () => {},
  onRejectWithComment: async () => {},
  onResolveThread: async () => {},
  onApprove: async () => {},
  onCancelApproval: async () => {},
  onNotifyApprovalRequest: async () => {},
  onOpenInGitlab: () => {},
  onToggleMrStatus: async () => 'C',
  onRebase: async () => {},
  onMerge: async () => {},
  onUpdateMergeRequest: async () => {},
  ...overrides,
});
