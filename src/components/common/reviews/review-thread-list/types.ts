export type ActivityObjectClickPayload = {
  token: string;
  threadId: number;
  reviewId: number;
  mrInfoSeq: string;
  projectId?: number;
  taskId?: number;
  milestoneId?: number;
  branchName?: string;
  eventCode?: string;
};

export type {
  DiffSide,
  DiffLineRef,
  DiffRefs,
  ReviewPosition,
  ReviewText,
  ReviewItem,
  ReviewCreateRequest,
  ReviewThread,
} from '@/types/review';
