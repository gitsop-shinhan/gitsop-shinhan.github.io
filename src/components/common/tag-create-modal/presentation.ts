import type { RepositoryRefOption, RepositoryRefSelectData } from '@/components/repository/repository-ref-select/types';
import type { TagCreateInput } from '@/components/tags/tags-screen/types';
import type { TagCreateCommitOption } from './types';

type BuildTagCreateTargetSelectDataParams = {
  branchNames: string[];
  recentCommits: TagCreateCommitOption[];
  selectedTarget?: Pick<TagCreateInput, 'targetRef' | 'targetType'>;
};

const toUniqueTextList = (values: string[]) => Array.from(
  new Set(
    values
      .map((value) => value.trim())
      .filter((value) => value.length > 0),
  ),
);

export const buildTagCreateTargetSelectData = ({
  branchNames,
  recentCommits,
  selectedTarget,
}: BuildTagCreateTargetSelectDataParams): RepositoryRefSelectData => ({
  selectedName: selectedTarget?.targetRef ?? '',
  selectedType: selectedTarget?.targetType ?? 'branch',
  branchOptions: toUniqueTextList(branchNames).map((name) => ({
    type: 'branch',
    name,
  })),
  tagOptions: [],
  commitOptions: recentCommits
    .filter((commit) => commit.sha.trim().length > 0)
    .map((commit) => ({
      type: 'commit',
      name: commit.sha,
      label: commit.title.trim() || commit.sha.slice(0, 8),
      searchText: [commit.title, commit.sha.slice(0, 8), commit.sha].filter(Boolean).join(' '),
    })),
  disabled: branchNames.length === 0 && recentCommits.length === 0,
});

export const resolveTagCreateInputFromRefOption = (
  option: RepositoryRefOption,
): Pick<TagCreateInput, 'targetRef' | 'targetType'> => ({
  targetType: option.type === 'commit' ? 'commit' : 'branch',
  targetRef: option.name,
});
