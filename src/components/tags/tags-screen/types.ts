import type { TagCreateCommitOption } from '@/components/common/tag-create-modal/types';

export type TagSortOption = 'updated_desc' | 'name_asc' | 'version_desc';

export type TagTargetType = 'branch' | 'commit';

export type TagItem = {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  committedDate?: string;
  targetSha: string;
  targetType: TagTargetType;
  targetRef: string;
};

export type TagCreateInput = {
  name: string;
  description: string;
  targetRef: string;
  targetType: TagTargetType;
};

export type TagsScreenData = {
  projectName: string;
  items: TagItem[];
  branchOptions: string[];
  commitOptions: TagCreateCommitOption[];
};
