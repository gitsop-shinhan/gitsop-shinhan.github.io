/**
 * 통합 Merge Request 타입 정의
 *
 * 기존에 TableMR, ListMR, MRStateCell, mergeRequestDetail.types.ts 등
 * 여러 곳에서 중복 정의되던 MR 관련 타입을 한 곳으로 통합.
 */

/** MR의 기본 4가지 상태 */
export type MergeRequestState = 'open' | 'merged' | 'closed' | 'draft';

/** API 응답 파싱 시 매핑 실패 fallback을 포함한 확장 타입 */
export type MergeRequestStatus = MergeRequestState | 'unknown';

/** 파이프라인 상태 */
export type PipelineStatus =
  | 'passed'
  | 'failed'
  | 'running'
  | 'canceled'
  | 'pending'
  | 'manual'
  | 'no_pipeline';

/** 승인 상태 */
export type ApprovalStatus =
  | 'approved'
  | 'pending'
  | 'changes_requested'
  | 'blocked'
  | 'mergeable'
  | 'unknown';

/** MR 테이블 행 데이터 */
export interface MRTableRow {
  key: string;
  id: number;
  mrIid: string;
  pipelineIid?: string;
  title: string;
  issueKey?: string;
  sourceBranch?: string;
  createdAt: string;
  updatedAt: string;
  projectName: string;
  author: string;
  authorAvatarUrl?: string;
  reviewers: string[];
  mrState: MergeRequestState;
  approvalStatus: ApprovalStatus;
  approvalProgress?: string;
  isJikirinoEnabled?: boolean;
  pipelineStatus?: PipelineStatus;
  commentCount?: number;
}

/** MR 리스트 아이템 데이터 */
export interface ListMRItemData {
  id: number;
  title: string;
  mrStatus: MergeRequestState;
  projectName: string;
  sourceBranch: string;
  targetBranch: string;
  pipelineStatus?: PipelineStatus;
  approvalStatus?: ApprovalStatus;
  changesRequestedCount?: number;
  approvalProgress?: string;
  updatedAt: string;
}

/** 대시보드 MR 현황 아이템 */
export interface MRStatusItem {
  label: string;
  count: number;
  isNew?: boolean;
  newCount?: number;
}
