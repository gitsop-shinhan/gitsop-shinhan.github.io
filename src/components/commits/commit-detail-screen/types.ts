import type { PipelineDisplayStatus } from '@/components/pipelines/common/pipeline-status';
import type { PipelineListStage } from '@/components/pipelines/pipeline-list-screen/types';
import type { MRDiffPreview } from '@/components/merge-requests/mr-detail-screen/tabs/types';

export type CommitDetailRelatedTag = {
  name: string;
  targetSha: string;
};

export type CommitDetailRelatedMergeRequest = {
  label: string;
  requestId: number;
};

export type CommitDetailScreenData = {
  commitId: string;
  title: string;
  authorName: string;
  authorAvatarUrl?: string;
  committedAt: string;
  parentCommitId?: string;
  relatedBranches: string[];
  relatedTags: CommitDetailRelatedTag[];
  relatedMergeRequests: CommitDetailRelatedMergeRequest[];
  relatedPipeline?: {
    iid: string;
    status: PipelineDisplayStatus;
    startedAt?: string;
    refName?: string;
    stages?: PipelineListStage[];
    pipelineDetail?: Record<string, unknown>;
  };
  changes: MRDiffPreview[];
};
