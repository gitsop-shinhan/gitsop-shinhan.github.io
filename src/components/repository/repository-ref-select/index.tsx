'use client';

import { useMemo, useState } from 'react';
import { Select } from 'antd';
import { useTranslations } from 'next-intl';
import { DownOutlined, SearchOutlined } from '@/components/common/icons';
import type { RepositoryRefSelectActions } from './actions';
import type { RepositoryRefSelectData } from './types';
import {
  buildRepositoryRefSections,
  type Section,
} from './sections';
import styles from './repository-ref-select.module.css';

export interface RepositoryRefSelectProps {
  data: RepositoryRefSelectData;
  actions: RepositoryRefSelectActions;
  placeholder?: string;
  className?: string;
}

export default function RepositoryRefSelect({
  data,
  actions,
  placeholder,
  className,
}: RepositoryRefSelectProps) {
  const tRepo = useTranslations('repository');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const sections = useMemo<Section[]>(
    () => buildRepositoryRefSections(data),
    [data],
  );

  const optionByValue = useMemo(
    () => new Map(sections.flatMap((section) => section.options.map((option) => [option.value, option.ref] as const))),
    [sections],
  );

  const selectedValue = useMemo(() => {
    const matchedOption = sections
      .flatMap((section) => section.options)
      .find((option) => (
        option.ref.type === data.selectedType
        && option.ref.name === data.selectedName
      ));

    return matchedOption?.value;
  }, [data.selectedName, data.selectedType, sections]);

  const groupedOptions = useMemo(() => sections.map((section) => ({
    label: section.label,
    options: section.options,
  })), [sections]);

  const handleChange = (value: string) => {
    const nextOption = optionByValue.get(value);
    if (!nextOption) {
      return;
    }

    void Promise.resolve(actions.onSelectRef(nextOption)).catch(() => {});
  };

  const filterOption = (input: string, option?: { searchText?: unknown; label?: unknown }) => {
    if (typeof option?.searchText === 'string') {
      return option.searchText.toLowerCase().includes(input.trim().toLowerCase());
    }

    if (typeof option?.label !== 'string') {
      return false;
    }

    return option.label.toLowerCase().includes(input.trim().toLowerCase());
  };

  const notFoundContent = (
    <div className={styles.emptyState}>{tRepo('noRefsFound')}</div>
  );

  return (
    <Select
      value={selectedValue}
      options={groupedOptions}
      className={className ? `${styles.select} ${className}` : styles.select}
      classNames={{
        popup: {
          root: styles.popup,
        },
      }}
      disabled={data.disabled}
      placeholder={placeholder}
      showSearch
      suffixIcon={dropdownOpen
        ? <SearchOutlined />
        : <DownOutlined />}
      optionFilterProp="label"
      filterOption={filterOption}
      notFoundContent={notFoundContent}
      onOpenChange={setDropdownOpen}
      onChange={handleChange}
    />
  );
}
