import type {
  ProjectMilestoneListSearchCriteria,
  ProjectMilestoneListSearchField,
  ProjectMilestoneListSearchSuggestions,
} from './types';

type MilestoneListSearchFieldLabels = Record<ProjectMilestoneListSearchField, string>;

export type MilestoneListSearchOption =
  | {
    kind: 'field';
    label: string;
    value: ProjectMilestoneListSearchField;
  }
  | {
    kind: 'value';
    label: string;
    value: string;
  };

type BuildMilestoneListSearchOptionsInput = {
  criteria: ProjectMilestoneListSearchCriteria;
  fieldLabels: MilestoneListSearchFieldLabels;
  keyword: string;
  pendingField?: ProjectMilestoneListSearchField;
  suggestions: ProjectMilestoneListSearchSuggestions;
};

const milestoneListSearchFieldOrder: ProjectMilestoneListSearchField[] = [
  'milestoneName',
  'milestoneId',
];

const normalizeSearchText = (value: string | undefined) => value?.trim().toLowerCase() ?? '';

const milestoneListSearchSuggestionMap = (
  suggestions: ProjectMilestoneListSearchSuggestions,
): Record<ProjectMilestoneListSearchField, string[]> => ({
  milestoneId: suggestions.milestoneIds,
  milestoneName: suggestions.milestoneNames,
});

export const buildMilestoneListSearchOptions = ({
  fieldLabels,
  keyword,
  pendingField,
  suggestions,
}: BuildMilestoneListSearchOptionsInput): MilestoneListSearchOption[] => {
  const normalizedKeyword = normalizeSearchText(keyword);

  if (!pendingField) {
    return milestoneListSearchFieldOrder
      .map((field) => ({
        kind: 'field' as const,
        label: fieldLabels[field],
        value: field,
      }))
      .filter((option) => {
        if (!normalizedKeyword) {
          return true;
        }

        return normalizeSearchText(option.label).includes(normalizedKeyword);
      });
  }

  return milestoneListSearchSuggestionMap(suggestions)[pendingField]
    .filter((value) => {
      if (!normalizedKeyword) {
        return true;
      }

      return normalizeSearchText(value).includes(normalizedKeyword);
    })
    .map((value) => ({
      kind: 'value' as const,
      label: value,
      value,
    }));
};

export const applyMilestoneListSearchValue = (
  criteria: ProjectMilestoneListSearchCriteria,
  field: ProjectMilestoneListSearchField,
  value: string,
): ProjectMilestoneListSearchCriteria => {
  const normalizedValue = value.trim();
  if (!normalizedValue) {
    return criteria;
  }

  return {
    [field]: normalizedValue,
  };
};

export const removeMilestoneListSearchField = (
  criteria: ProjectMilestoneListSearchCriteria,
  field: ProjectMilestoneListSearchField,
): ProjectMilestoneListSearchCriteria => {
  const nextCriteria = { ...criteria };
  delete nextCriteria[field];
  return nextCriteria;
};

export const getLastMilestoneListSearchField = (
  criteria: ProjectMilestoneListSearchCriteria,
): ProjectMilestoneListSearchField | undefined => {
  const appliedFields = milestoneListSearchFieldOrder.filter((field) => Boolean(criteria[field]));
  return appliedFields[appliedFields.length - 1];
};
