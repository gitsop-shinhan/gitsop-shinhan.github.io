'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import CriteriaSearchBuilder, {
  type CriteriaSearchField,
} from '@/components/common/criteria-search-builder';
import type {
  ProjectListSearchCriteria,
  ProjectListSearchField,
  ProjectListSearchSuggestions,
} from './types';

export interface ProjectListSearchBuilderProps {
  className?: string;
  placeholder: string;
  initialCriteria: ProjectListSearchCriteria;
  suggestions: ProjectListSearchSuggestions;
  searchAriaLabel: string;
  onSubmit: (criteria: ProjectListSearchCriteria) => Promise<void> | void;
}

export default function ProjectListSearchBuilder({
  className,
  placeholder,
  initialCriteria,
  suggestions,
  searchAriaLabel,
  onSubmit,
}: ProjectListSearchBuilderProps) {
  const t = useTranslations('repository.projectPage.list');

  const fields = useMemo<CriteriaSearchField<ProjectListSearchField>[]>(() => ([
    {
      key: 'projectName',
      label: t('searchFields.projectName'),
      type: 'text',
      suggestions: suggestions.projectNames,
    },
    {
      key: 'projectId',
      label: t('searchFields.projectId'),
      type: 'text',
      suggestions: suggestions.projectIds,
    },
    {
      key: 'startDate',
      label: t('searchFields.startDate'),
      type: 'date',
    },
    {
      key: 'endDate',
      label: t('searchFields.endDate'),
      type: 'date',
    },
  ]), [suggestions.projectIds, suggestions.projectNames, t]);

  return (
    <CriteriaSearchBuilder
      className={className}
      placeholder={placeholder}
      criteria={initialCriteria}
      fields={fields}
      searchAriaLabel={searchAriaLabel}
      emptyMessage={t('searchEmpty')}
      dateFieldOrder={['startDate', 'endDate']}
      onSubmit={onSubmit}
    />
  );
}
