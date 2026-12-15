'use client';

import { Dropdown, Input, Space, Tag, Typography } from 'antd';
import type { InputRef } from 'antd';
import { useTranslations } from 'next-intl';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { SearchOutlined } from '@/components/common/icons';
import {
  applyMilestoneListSearchValue,
  buildMilestoneListSearchOptions,
  getLastMilestoneListSearchField,
  removeMilestoneListSearchField,
  type MilestoneListSearchOption,
} from './project-milestone-list-search-builder.runtime';
import type {
  ProjectMilestoneListSearchCriteria,
  ProjectMilestoneListSearchField,
  ProjectMilestoneListSearchSuggestions,
} from './types';

export interface ProjectMilestoneListSearchBuilderProps {
  placeholder: string;
  criteria: ProjectMilestoneListSearchCriteria;
  suggestions: ProjectMilestoneListSearchSuggestions;
  searchAriaLabel: string;
  onSubmit: (criteria: ProjectMilestoneListSearchCriteria) => Promise<void> | void;
}

const milestoneListSearchFieldOrder: ProjectMilestoneListSearchField[] = [
  'milestoneName',
  'milestoneId',
];

const hasText = (value: string) => value.trim().length > 0;

const encodeSearchOption = (option: MilestoneListSearchOption) => (
  option.kind === 'field' ? `field:${option.value}` : `value:${option.value}`
);

export default function ProjectMilestoneListSearchBuilder({
  placeholder,
  criteria,
  suggestions,
  searchAriaLabel,
  onSubmit,
}: ProjectMilestoneListSearchBuilderProps) {
  const t = useTranslations('repository.projectPage.milestoneBrowser');
  const inputRef = useRef<InputRef>(null);
  const [draftKeyword, setDraftKeyword] = useState('');
  const [pendingField, setPendingField] = useState<ProjectMilestoneListSearchField | undefined>(undefined);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    setDraftKeyword('');
    setPendingField(undefined);
  }, [criteria.milestoneId, criteria.milestoneName]);

  const fieldLabels = useMemo<Record<ProjectMilestoneListSearchField, string>>(() => ({
    milestoneName: t('searchFields.milestoneName'),
    milestoneId: t('searchFields.milestoneId'),
  }), [t]);

  const searchOptions = useMemo(() => (
    buildMilestoneListSearchOptions({
      criteria,
      fieldLabels,
      keyword: draftKeyword,
      pendingField,
      suggestions,
    })
  ), [criteria, draftKeyword, fieldLabels, pendingField, suggestions]);

  const searchOptionMap = useMemo(() => (
    new Map(searchOptions.map((option) => [encodeSearchOption(option), option]))
  ), [searchOptions]);
  const menuItems = useMemo(() => (
    searchOptions.length > 0
      ? searchOptions.map((option) => ({
        key: encodeSearchOption(option),
        label: option.label,
      }))
      : [{
        key: 'empty',
        label: t('searchEmpty'),
        disabled: true,
      }]
  ), [searchOptions, t]);

  const focusInput = () => {
    globalThis.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const submitCriteria = (nextCriteria: ProjectMilestoneListSearchCriteria) => {
    setDraftKeyword('');
    setPendingField(undefined);
    setIsDropdownOpen(true);
    focusInput();
    void onSubmit(nextCriteria);
  };

  const commitPendingValue = (value: string) => {
    if (!pendingField) {
      return;
    }

    const nextCriteria = applyMilestoneListSearchValue(criteria, pendingField, value);
    if (nextCriteria === criteria) {
      return;
    }

    submitCriteria(nextCriteria);
  };

  const removeFilter = (field: ProjectMilestoneListSearchField) => {
    submitCriteria(removeMilestoneListSearchField(criteria, field));
  };

  const handleOptionSelect = (option: MilestoneListSearchOption) => {
    if (option.kind === 'field') {
      setPendingField(option.value);
      setDraftKeyword('');
      setIsDropdownOpen(true);
      focusInput();
      return;
    }

    commitPendingValue(option.value);
  };

  const handleSearchAction = () => {
    if (pendingField && hasText(draftKeyword)) {
      commitPendingValue(draftKeyword);
      return;
    }

    if (!pendingField && searchOptions.length > 0 && hasText(draftKeyword)) {
      handleOptionSelect(searchOptions[0]);
      return;
    }

    setIsDropdownOpen(true);
    focusInput();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsDropdownOpen(false);
      return;
    }

    if (event.key === 'Backspace' && !draftKeyword) {
      if (pendingField) {
        event.preventDefault();
        setPendingField(undefined);
        setIsDropdownOpen(true);
        return;
      }

      const lastField = getLastMilestoneListSearchField(criteria);
      if (lastField) {
        event.preventDefault();
        removeFilter(lastField);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      setIsDropdownOpen(true);
    }

    if (event.key === 'Enter' && !pendingField && searchOptions.length > 0) {
      event.preventDefault();
      handleOptionSelect(searchOptions[0]);
    }
  };

  const hasAppliedCriteria = milestoneListSearchFieldOrder.some((field) => Boolean(criteria[field]));
  const appliedField = milestoneListSearchFieldOrder.find((field) => Boolean(criteria[field]));
  const appliedValue = appliedField ? criteria[appliedField] : undefined;
  const inputPrefix = pendingField ? (
    <Space size={4}>
      <Tag
        closable
        onClose={(event) => {
          event.preventDefault();
          setPendingField(undefined);
          setDraftKeyword('');
          setIsDropdownOpen(true);
          focusInput();
        }}
      >
        {fieldLabels[pendingField]}
      </Tag>
      <Typography.Text type='secondary'>=</Typography.Text>
    </Space>
  ) : hasAppliedCriteria && appliedField && appliedValue ? (
    <Space size={4}>
      <Tag
        closable
        onClose={(event) => {
          event.preventDefault();
          removeFilter(appliedField);
        }}
      >
        {fieldLabels[appliedField]}
      </Tag>
      <Typography.Text type='secondary'>=</Typography.Text>
      <Tag
        closable
        onClose={(event) => {
          event.preventDefault();
          removeFilter(appliedField);
        }}
      >
        {appliedValue}
      </Tag>
    </Space>
  ) : null;

  return (
    <Dropdown
      open={isDropdownOpen}
      trigger={['click']}
      onOpenChange={(nextOpen) => {
        setIsDropdownOpen(nextOpen);
      }}
      menu={{
        items: menuItems,
        onClick: ({ key }) => {
          const selectedOption = searchOptionMap.get(String(key));
          if (selectedOption) {
            handleOptionSelect(selectedOption);
          }
        },
      }}
    >
      <div>
        <Input
          ref={inputRef}
          allowClear
          placeholder={!hasAppliedCriteria && !pendingField ? placeholder : ''}
          aria-label={searchAriaLabel}
          value={draftKeyword}
          onClick={() => {
            setIsDropdownOpen(true);
          }}
          onFocus={() => {
            setIsDropdownOpen(true);
          }}
          onChange={(event) => {
            setDraftKeyword(event.target.value);
            setIsDropdownOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          onPressEnter={handleSearchAction}
          onClear={() => {
            if (pendingField) {
              setPendingField(undefined);
              setDraftKeyword('');
              return;
            }

            if (appliedField) {
              removeFilter(appliedField);
            }
          }}
          prefix={inputPrefix}
          suffix={(
            <SearchOutlined
              onMouseDown={(event) => {
                event.preventDefault();
              }}
              onClick={handleSearchAction}
            />
          )}
        />
      </div>
    </Dropdown>
  );
}
