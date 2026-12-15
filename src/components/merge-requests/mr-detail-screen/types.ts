import type {
  DiffRefs,
  ReviewItem,
  ReviewThread,
} from '@/types/review';
import type { SecuritySeverityCounts } from '@/lib/normalizers/security';

export type MergeRequestHistUser = {
  searchCondition?: string;
  searchKeyword?: string;
  searchUseYn?: string;
  pageIndex?: number;
  pageUnit?: number;
  pageSize?: number;
  firstIndex?: number;
  lastIndex?: number;
  recordCountPerPage?: number;
  searchKeywordFrom?: string;
  searchKeywordTo?: string;
  frstRegisterPnttm?: null;
  frstRegisterId?: null;
  lastUpdusrPnttm?: null;
  lastUpdusrId?: null;
  sbscrbSttus?: string;
  list?: null;
  id?: null | string;
  name?: null | string;
  uniqId?: null | string;
  userRole?: null | string;
  userId?: null | string;
  userNm?: string;
  username?: string;
  deptNm?: string;
  companyNm?: string;
  authCode?: null | string;
  userRoleCode?: null | string;
  userRoleCodeNm?: null | string;
  gitType?: null | string;
  gitToken?: null | string;
  createDttm?: null | string;
  createUserId?: null | string;
  updateDttm?: null | string;
  updateUserId?: null | string;
  positionNm?: null | string;
  expireDate?: null | string;
  authCodeList?: null;
  userRoleCodeList?: null;
  mattermostUserId?: null | string;
};

export type MergeRequestHistPlugin = {
  use?: boolean;
  data?: unknown;
};

export type MergeRequestHist = {
  mrInfoSeq?: number;
  mergeRequestIid?: string;
  envGrpNm?: string;
  prjId?: string;
  prjNm?: string;
  sourceBranchNm?: string;
  targetBranchNm?: string;
  tagId?: null;
  delYn?: string;
  mrTitle?: string;
  mrDesc?: string;
  mrRequesterId?: string;
  mrRequesterNm?: null | string;
  mrStatus?: string;
  requestDttm?: string;
  approveStatus?: string;
  assigneeId?: null | string;
  assigneeNm?: null | string;
  assigneeIds?: string;
  assigneeDttm?: null | string;
  assigneeComment?: null | string;
  assigneeApproveStatus?: null | string;
  reviewerId?: null | string;
  reviewerIds?: string;
  reviewerNm?: null | string;
  reviewerDttm?: null | string;
  reviewerComment?: null | string;
  reviewerApproveStatus?: null | string;
  managerId?: null | string;
  managerNm?: null | string;
  managerIds?: string;
  managerDttm?: null | string;
  managerComment?: null | string;
  managerApproveStatus?: null | string;
  requester?: MergeRequestHistUser;
  reviewer?: MergeRequestHistUser | null;
  assignee?: MergeRequestHistUser | null;
  manager?: MergeRequestHistUser | null;
  pmsInfo?: {
    issuId?: string;
    milestone?: string;
    pmsId?: number;
    pmsCode?: string;
    taskId?: number;
    milestoneId?: number;
  };
  pluginsInfo?: Record<string, MergeRequestHistPlugin>;
  rebase?: boolean;
  rebaseInProgress?: boolean;
  mergeStatus?: string;
  mergeError?: string | null;
  hasConflicts?: boolean;
};

export type MergeRequestReview = ReviewItem;

import type {
  MergeRequestStatus,
  PipelineStatus,
  ApprovalStatus,
} from '@/types/merge-request';

export type { MergeRequestStatus, PipelineStatus, ApprovalStatus };

export type MergeRequestUser = {
  id: string;
  name: string;
  username?: string;
  avatarUrl?: string;
  userRoleCode?: string;
};

export type MergeRequestStats = {
  commits: number;
  filesChanged: number;
  additions: number;
  deletions: number;
};

export type MergeRequestCommitItem = {
  id: string;
  title: string;
  authorName: string;
  authorAvatarUrl?: string;
  committedAt: string;
  tag?: string;
  pipelineStatus?: PipelineStatus;
};

export type MergeRequestDiffComment = {
  id: string;
  threadId?: number;
  parentId?: number;
  reviewId?: number;
  reviewType?: string;
  authorName: string;
  authorUserId?: string;
  authorAvatarUrl?: string;
  createdAt: string;
  text: string;
  line?: {
    side: 'old' | 'new';
    lineNumber: number;
  };
};

export type MergeRequestDiffPreview = {
  id: string;
  filename: string;
  oldCode: string;
  newCode: string;
  oldPath?: string;
  newPath?: string;
  diffRefs?: DiffRefs;
  comments?: MergeRequestDiffComment[];
};

export type MergeRequestMergeOptions = {
  deleteSourceBranchAfterMerge: boolean;
  squashCommits: boolean;
};

export type MergeRequestApproverUser = {
  userId: string;
  userNm: string;
  reviewId?: string;
  status: boolean;
};

export type MergeRequestApproverProcess = {
  total: number;
  processing: number;
};

export type MergeRequestApproverResponse = {
  type: string;
  process: MergeRequestApproverProcess;
  mrApproveUsers: MergeRequestApproverUser[];
};

export type MergeRequestApprovalSummary = {
  required: number;
  approved: number;
  processing?: number;
};

export type MergeRequestApprovalScope = 'allMembers' | 'assignedApprovers';

export type MergeRequestRejectedApprovalEntry = {
  userId: string;
  userNm: string;
  threadId: number;
  reviewId: number;
  createdAt?: string;
};

export type SecuritySummary = {
  status: boolean;
  severityCounts: SecuritySeverityCounts;
  scanCompletedAt?: string;
};

export type MergeRequestTestApproveStatus = {
  ecams: boolean;
  rinoSec: boolean;
  itbpi: boolean;
};

export type MergeRequestLinkedTicketSummary = {
  id: string;
  label?: string;
  statusLabel?: string;
};

export type MergeRequestMilestoneStatus = 'not_started' | 'in_progress' | 'completed' | 'expired';

export type MergeRequestLinkedMilestoneSummary = {
  id: string;
  name: string;
  status: MergeRequestMilestoneStatus;
  progressPercent: number;
  startDate: string;
  endDate: string;
  overdueDays?: number;
};

export type MergeRequestDetailUi = {
  pipelineStatus?: PipelineStatus;
  pipelineQuerySha?: string;
  sourceBranchHeadSha?: string;
  targetBranchHeadSha?: string;
  updatedAt?: string;
  labels?: string[];
  stats?: MergeRequestStats;
  commits?: MergeRequestCommitItem[];
  diffPreviews?: MergeRequestDiffPreview[];
  pluginKeys?: string[];
  pluginSettings?: Record<string, boolean>;
  mergeOptions?: MergeRequestMergeOptions;
  inlineDiffContextByThreadId?: Record<number, { oldCode: string; newCode: string }>;
  approvalSummary?: MergeRequestApprovalSummary;
  approverInfo?: MergeRequestApproverResponse;
  canCurrentUserApprove?: boolean;
  canCurrentUserMerge?: boolean;
  hasCurrentUserApproved?: boolean;
  currentUserCandidateIds?: string[];
  currentUserProjectRoleCode?: string;
  requesterProjectRoleCode?: string;
  approvalScope?: MergeRequestApprovalScope;
  rejectedApprovalEntries?: MergeRequestRejectedApprovalEntry[];
  reviewers?: MergeRequestUser[];
  assignees?: MergeRequestUser[];
  managers?: MergeRequestUser[];
  threads: ReviewThread[];
  securitySummary?: SecuritySummary;
  testApproveStatus?: MergeRequestTestApproveStatus;
  linkedTicketSummary?: MergeRequestLinkedTicketSummary;
  linkedMilestoneSummary?: MergeRequestLinkedMilestoneSummary;
};

export type MergeRequestDetailData = {
  mr: MergeRequestHist;
  reviews: MergeRequestReview[];
  ui: MergeRequestDetailUi;
};
