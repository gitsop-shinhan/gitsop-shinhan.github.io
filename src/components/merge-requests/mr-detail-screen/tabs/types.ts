import type { CommitListItem } from '@/components/common/commit-list';
import type { MRTabKey } from '@/lib/merge-requests/mr-detail-tab';
import type { DiffRefs, ReviewPosition } from '@/types/review';

export type { MRTabKey };

export type MRCommitItem = CommitListItem;

export type MRDiffComment = {
  id: string;
  threadId?: number;
  parentId?: number;
  reviewId?: number;
  reviewType?: string;
  position?: ReviewPosition;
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

export type MRDiffPreview = {
  id: string;
  filename: string;
  oldCode: string;
  newCode: string;
  oldPath?: string;
  newPath?: string;
  diffRefs?: DiffRefs;
  comments?: MRDiffComment[];
};
