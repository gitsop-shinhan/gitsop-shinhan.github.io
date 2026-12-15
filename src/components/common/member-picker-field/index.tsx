'use client';

import { Fragment, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { CloseOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Divider, Flex, Select, Spin, Typography } from 'antd';
import type { DefaultOptionType } from 'antd/es/select';
import ProfileAvatar from '@/components/common/profile-avatar';
import styles from './member-picker-field.module.css';

export type MemberPickerFieldAppearance = 'card' | 'list';

export interface MemberPickerFieldOption {
  value: string;
  label: string;
  secondaryLabel?: string;
  avatarSrc?: string;
}

export interface MemberPickerFieldProps {
  value?: string[];
  options: MemberPickerFieldOption[];
  placeholder: string;
  loading?: boolean;
  selectedMembersLoading?: boolean;
  notFoundContent?: ReactNode;
  emptyContent?: ReactNode;
  onChange?: (nextValue: string[]) => void;
  onSearch?: (keyword: string) => void | Promise<void>;
  removeButtonLabel: string;
  appearance?: MemberPickerFieldAppearance;
}

const { Text } = Typography;

export default function MemberPickerField({
  value,
  options,
  placeholder,
  loading = false,
  selectedMembersLoading = false,
  notFoundContent = null,
  emptyContent,
  onChange,
  onSearch,
  removeButtonLabel,
  appearance = 'card',
}: MemberPickerFieldProps) {
  const [searchValue, setSearchValue] = useState('');
  const [optimisticHiddenValues, setOptimisticHiddenValues] = useState<string[]>([]);
  const selectedOptionMapRef = useRef(new Map<string, MemberPickerFieldOption>());

  useEffect(() => {
    for (const option of options) {
      selectedOptionMapRef.current.set(option.value, option);
    }
  }, [options]);

  useEffect(() => {
    setOptimisticHiddenValues((currentValues) => {
      const selectedValueSet = new Set(value ?? []);
      return currentValues.filter((candidateValue) => !selectedValueSet.has(candidateValue));
    });
  }, [value]);

  const selectableOptions = useMemo(() => {
    const hiddenValueSet = new Set([...(value ?? []), ...optimisticHiddenValues]);
    return options.filter((option) => !hiddenValueSet.has(option.value));
  }, [optimisticHiddenValues, options, value]);

  const selectedMembers = useMemo(() => {
    const selectedOptionMap = new Map<string, MemberPickerFieldOption>();

    for (const option of options) {
      selectedOptionMap.set(option.value, option);
    }

    for (const [selectedValue, selectedOption] of selectedOptionMapRef.current.entries()) {
      if (!selectedOptionMap.has(selectedValue)) {
        selectedOptionMap.set(selectedValue, selectedOption);
      }
    }

    return (value ?? []).map((selectedValue) => {
      const selectedOption = selectedOptionMap.get(selectedValue);
      return selectedOption ?? {
        value: selectedValue,
        label: selectedValue,
        secondaryLabel: selectedValue,
      };
    });
  }, [options, value]);

  const handleSearch = (keyword: string) => {
    setSearchValue(keyword);
    void Promise.resolve(onSearch?.(keyword));
  };

  const handleRemove = (memberValue: string) => {
    setOptimisticHiddenValues((currentValues) => {
      return currentValues.filter((candidateValue) => candidateValue !== memberValue);
    });
    onChange?.((value ?? []).filter((selectedValue) => selectedValue !== memberValue));
  };

  const renderMemberMeta = (member: MemberPickerFieldOption) => {
    return (
      <div className={styles.memberMeta}>
        <Text strong ellipsis>{member.label || member.value}</Text>
        {member.secondaryLabel ? (
          <Text type="secondary" ellipsis>{member.secondaryLabel}</Text>
        ) : null}
      </div>
    );
  };

  const renderRemoveButton = (memberValue: string) => {
    return (
      <Button
        type="text"
        shape="circle"
        size="small"
        icon={<CloseOutlined />}
        aria-label={removeButtonLabel}
        className={styles.removeButton}
        onClick={() => {
          handleRemove(memberValue);
        }}
      />
    );
  };

  const handleSelect = (selectedValue: string, option: DefaultOptionType) => {
    const normalizedValue = String(selectedValue);
    const selectedOption = selectableOptions.find((candidate) => candidate.value === normalizedValue)
      ?? selectedOptionMapRef.current.get(normalizedValue)
      ?? {
        value: normalizedValue,
        label: typeof option.label === 'string' ? option.label : normalizedValue,
        secondaryLabel: typeof option.title === 'string' ? option.title : undefined,
      };

    selectedOptionMapRef.current.set(normalizedValue, selectedOption);
    setOptimisticHiddenValues((currentValues) => {
      return currentValues.includes(normalizedValue)
        ? currentValues
        : [...currentValues, normalizedValue];
    });
    setSearchValue('');
    void Promise.resolve(onSearch?.(''));

    if ((value ?? []).includes(normalizedValue)) {
      return;
    }

    onChange?.([...(value ?? []), normalizedValue]);
  };

  return (
    <div className={styles.field}>
      <Select
        showSearch
        allowClear
        filterOption={false}
        optionFilterProp="label"
        suffixIcon={<SearchOutlined className={styles.searchIcon} />}
        placeholder={placeholder}
        loading={loading}
        notFoundContent={searchValue.trim() ? notFoundContent : null}
        options={selectableOptions.map((option) => ({
          value: option.value,
          label: option.label,
          title: option.secondaryLabel,
        }))}
        value={undefined}
        searchValue={searchValue}
        className={styles.searchSelect}
        onClear={() => {
          setSearchValue('');
          void Promise.resolve(onSearch?.(''));
        }}
        onSearch={handleSearch}
        optionRender={(option) => {
          const secondaryLabel = typeof option.data.title === 'string'
            ? option.data.title
            : undefined;

          return (
            <div className={styles.option}>
              <Text strong>{String(option.data.label ?? option.data.value)}</Text>
              {secondaryLabel ? (
                <Text type="secondary">{secondaryLabel}</Text>
              ) : null}
            </div>
          );
        }}
        onSelect={(selectedValue, option) => handleSelect(String(selectedValue), option)}
      />

      {selectedMembersLoading && (value?.length ?? 0) > 0 ? (
        appearance === 'list' ? (
          <Card className={styles.selectedListCard}>
            <div className={styles.loadingState}>
              <Spin size="small" />
            </div>
          </Card>
        ) : (
          <div className={styles.loadingState}>
            <Spin size="small" />
          </div>
        )
      ) : selectedMembers.length > 0 ? (
        appearance === 'list' ? (
          <Card className={styles.selectedListCard}>
            {selectedMembers.map((member, index) => (
              <Fragment key={member.value}>
                <Flex
                  align="center"
                  justify="space-between"
                  gap={12}
                  className={styles.selectedListRow}
                >
                  <Flex align="center" gap={12} className={styles.selectedListRowMain}>
                    <ProfileAvatar name={member.label || member.value} avatarSrc={member.avatarSrc} size={36} />
                    {renderMemberMeta(member)}
                  </Flex>
                  {renderRemoveButton(member.value)}
                </Flex>
                {index < selectedMembers.length - 1 ? (
                  <Divider className={styles.selectedListDivider} />
                ) : null}
              </Fragment>
            ))}
          </Card>
        ) : (
          <div className={styles.selectedCardList}>
            {selectedMembers.map((member) => (
              <Card key={member.value} size="small" className={styles.selectedCardItem}>
                <div className={styles.selectedCardBody}>
                  <ProfileAvatar name={member.label || member.value} avatarSrc={member.avatarSrc} size={32} />
                  {renderMemberMeta(member)}
                  {renderRemoveButton(member.value)}
                </div>
              </Card>
            ))}
          </div>
        )
      ) : emptyContent ? (
        <div className={styles.emptyState}>{emptyContent}</div>
      ) : null}
    </div>
  );
}
