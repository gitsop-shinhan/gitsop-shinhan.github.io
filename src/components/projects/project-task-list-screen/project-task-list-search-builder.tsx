'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import CriteriaSearchBuilder, {
  type CriteriaSearchBuilderProps,
  type CriteriaSearchField,
} from '@/components/common/criteria-search-builder';
import type {
  ProjectTaskSearchCriteria,
  ProjectTaskSearchField,
  ProjectTaskSearchSuggestions,
} from './types';

export interface ProjectTaskListSearchBuilderProps {
  scope?: CriteriaSearchBuilderProps<ProjectTaskSearchField>['scope'];
  placeholder: string;
  criteria: ProjectTaskSearchCriteria;
  suggestions: ProjectTaskSearchSuggestions;
  searchAriaLabel: string;
  onSubmit: (criteria: ProjectTaskSearchCriteria) => Promise<void> | void;
}

export default function ProjectTaskListSearchBuilder({
  scope,
  placeholder,
  criteria,
  suggestions,
  searchAriaLabel,
  onSubmit,
}: ProjectTaskListSearchBuilderProps) {
  const t = useTranslations('repository.projectPage.taskList');

  const fields = useMemo<CriteriaSearchField<ProjectTaskSearchField>[]>(() => ([
    {
      key: 'projectName',
      label: t('searchFields.projectName'),
      type: 'text',
      suggestions: suggestions.projectNames,
    },
    {
      key: 'taskName',
      label: t('searchFields.taskName'),
      type: 'text',
      suggestions: suggestions.taskNames,
    },
    {
      key: 'assignee',
      label: t('searchFields.assignee'),
      type: 'text',
      suggestions: suggestions.assignees,
    },
    {
      key: 'progressStatus',
      label: t('searchFields.progressStatus'),
      type: 'text',
      suggestions: suggestions.progressStatuses,
    },
  ]), [suggestions.assignees, suggestions.progressStatuses, suggestions.projectNames, suggestions.taskNames, t]);

  return (
    <CriteriaSearchBuilder
      scope={scope}
      placeholder={placeholder}
      criteria={criteria}
      fields={fields}
      searchAriaLabel={searchAriaLabel}
      emptyMessage={t('searchEmpty')}
      onSubmit={onSubmit}
    />
  );
}
