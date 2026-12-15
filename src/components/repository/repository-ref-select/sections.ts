import type { RepositoryRefOption, RepositoryRefSelectData } from './types';

export type RefOption = {
  label: string;
  value: string;
  ref: RepositoryRefOption;
  searchText: string;
};

export type Section = {
  label: string;
  options: RefOption[];
};

const getOptionLabel = (option: RepositoryRefOption) => (
  option.label
  ?? (
    option.type === 'commit'
      ? option.name.slice(0, 8)
      : option.name
  )
);

const getOptionSearchText = (option: RepositoryRefOption) => (
  option.searchText
  ?? [getOptionLabel(option), option.name, option.sha]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .join(' ')
);

export function encodeRepositoryRefOptionValue(option: RepositoryRefOption) {
  if (option.type === 'tag') {
    return `tag:${option.name}:${option.sha ?? ''}`;
  }

  return `${option.type}:${option.name}`;
}

export function buildRepositoryRefSections(data: RepositoryRefSelectData): Section[] {
  const sectionEntries: Array<{ label: string; items: RepositoryRefOption[] }> = [
    { label: 'Branch', items: data.branchOptions },
    { label: 'Tag', items: data.tagOptions },
    { label: 'Commit', items: data.commitOptions ?? [] },
  ];

  return sectionEntries
    .map((section) => ({
      label: section.label,
      options: section.items.map((item) => ({
        label: getOptionLabel(item),
        value: encodeRepositoryRefOptionValue(item),
        ref: item,
        searchText: getOptionSearchText(item),
      })),
    }))
    .filter((section) => section.options.length > 0);
}
