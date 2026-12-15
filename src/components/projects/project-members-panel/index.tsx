'use client';

import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { SearchOutlined } from '@ant-design/icons';
import { Button, Form, Select, Spin, Typography, theme } from 'antd';
import { CloseOutlined } from '@/components/common/icons';
import ProfileAvatar from '@/components/common/profile-avatar';
import type { ProjectMemberOption } from '@/components/projects/project-create-request-screen/types';
import {
  beginProjectMemberSearchReset,
  createProjectMemberSearchResetState,
  resolveProjectMemberSearchKeyword,
} from './project-members-panel.runtime';
import styles from './project-members-panel.module.css';

type ProjectMembersFieldProps = {
  value?: string[];
  options: ProjectMemberOption[];
  placeholder: string;
  loading: boolean;
  selectedMembersLoading?: boolean;
  disabled?: boolean;
  notFoundContent: ReactNode;
  emptyContent?: ReactNode;
  onChange?: (nextValue: string[]) => void;
  onSearch: (keyword: string) => void;
  removeButtonLabel: string;
};

type ProjectMembersPanelProps = {
  title: string;
  searchLabel: ReactNode;
  placeholder: string;
  options: ProjectMemberOption[];
  loading: boolean;
  selectedMembersLoading?: boolean;
  disabled?: boolean;
  notFoundContent: ReactNode;
  emptyContent?: ReactNode;
  onSearch: (keyword: string) => void;
  removeButtonLabel: string;
  className?: string;
};

type ExtendedProjectMembersToken = ReturnType<typeof theme.useToken>['token'] & {
  colorFillQuaternary?: string;
  colorIconBK?: string;
};

type ProjectMembersPanelStyleVars = CSSProperties & Record<
  | '--project-members-panel-bg'
  | '--project-members-panel-radius'
  | '--project-members-panel-title-color'
  | '--project-members-text-tertiary'
  | '--project-members-remove-icon-color'
  | '--project-members-remove-icon-size',
  string
>;

const splitProjectMemberLabel = (label?: string) => {
  if (!label) {
    return {
      name: '',
      department: undefined,
    };
  }

  const matched = /^(.*?)(?: \((.*)\))?$/.exec(label.trim());
  if (!matched) {
    return {
      name: label,
      department: undefined,
    };
  }

  return {
    name: matched[1] ?? label,
    department: matched[2] || undefined,
  };
};

const toProjectMemberMeta = (option: ProjectMemberOption | undefined, fallbackValue: string) => {
  const labelInfo = splitProjectMemberLabel(option?.label);
  const name = option?.userNm?.trim() || labelInfo.name || fallbackValue;

  return {
    name,
    secondaryLabel: option?.value?.trim() || fallbackValue,
  };
};

function ProjectMembersField({
  value,
  options,
  placeholder,
  loading,
  selectedMembersLoading = false,
  disabled,
  notFoundContent,
  emptyContent,
  onChange,
  onSearch,
  removeButtonLabel,
}: ProjectMembersFieldProps) {
  const [searchValue, setSearchValue] = useState('');
  const [optimisticHiddenValues, setOptimisticHiddenValues] = useState<string[]>([]);
  const selectedOptionMapRef = useRef(new Map<string, ProjectMemberOption>());
  const searchResetStateRef = useRef(createProjectMemberSearchResetState());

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
    const selectedOptionMap = new Map<string, ProjectMemberOption>();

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
      return {
        value: selectedValue,
        ...toProjectMemberMeta(selectedOption, selectedValue),
        avatarSrc: selectedOption?.avatarSrc,
      };
    });
  }, [options, value]);

  const handleSearchKeywordChange = (keyword: string) => {
    const resolution = resolveProjectMemberSearchKeyword(
      searchResetStateRef.current,
      keyword,
    );
    searchResetStateRef.current = resolution.nextState;
    if (resolution.shouldIgnore) {
      return;
    }

    setSearchValue(keyword);
    onSearch(keyword);
  };

  const clearSearchKeyword = (
    nextResetState = createProjectMemberSearchResetState(),
  ) => {
    searchResetStateRef.current = nextResetState;
    setSearchValue('');
    onSearch('');
  };

  return (
    <div className={styles.projectMembersField}>
      <Select
        showSearch
        allowClear
        filterOption={false}
        optionFilterProp="label"
        suffixIcon={<SearchOutlined className={styles.searchIcon} />}
        placeholder={placeholder}
        loading={loading}
        disabled={disabled === true}
        notFoundContent={searchValue.trim() ? notFoundContent : null}
        options={selectableOptions}
        value={null}
        searchValue={searchValue}
        className={styles.searchSelect}
        onClear={() => {
          clearSearchKeyword();
        }}
        onSearch={handleSearchKeywordChange}
        onSelect={(selectedValue, option) => {
          const normalizedValue = String(selectedValue);
          const selectedOption = selectableOptions.find((candidate) => candidate.value === normalizedValue)
            ?? selectedOptionMapRef.current.get(normalizedValue)
            ?? {
              value: normalizedValue,
              label: typeof option.label === 'string' ? option.label : normalizedValue,
              userNm: 'userNm' in option && typeof option.userNm === 'string' ? option.userNm : undefined,
              deptNm: 'deptNm' in option && typeof option.deptNm === 'string' ? option.deptNm : undefined,
            };

          selectedOptionMapRef.current.set(normalizedValue, selectedOption);
          setOptimisticHiddenValues((currentValues) => (
            currentValues.includes(normalizedValue)
              ? currentValues
              : [...currentValues, normalizedValue]
          ));
          clearSearchKeyword(beginProjectMemberSearchReset(searchValue, selectedOption.label));

          if ((value ?? []).includes(normalizedValue)) {
            return;
          }

          onChange?.([...(value ?? []), normalizedValue]);
        }}
      />

      {selectedMembersLoading && (value?.length ?? 0) > 0 ? (
        <div className={styles.loadingState}>
          <Spin size="small" />
        </div>
      ) : selectedMembers.length > 0 ? (
        <ul className={styles.memberList}>
          {selectedMembers.map((member) => (
            <li
              key={member.value}
              className={styles.memberListItem}
            >
              <div className={styles.memberMeta}>
                <div className={styles.memberIdentity}>
                  <ProfileAvatar name={member.name} avatarSrc={member.avatarSrc} />
                  <div className={styles.memberTextGroup}>
                    <Typography.Text className={styles.memberPrimaryLabel}>
                      {member.name}
                    </Typography.Text>

                    {member.secondaryLabel ? (
                      <Typography.Text
                        type="secondary"
                        ellipsis
                        className={styles.memberSecondaryLabel}
                      >
                        {member.secondaryLabel}
                      </Typography.Text>
                    ) : null}
                  </div>
                </div>

                <Button
                  shape="circle"
                  size="small"
                  aria-label={removeButtonLabel}
                  icon={<CloseOutlined className={styles.removeIcon} />}
                  disabled={disabled === true}
                  className={styles.removeButton}
                  onClick={() => {
                    setOptimisticHiddenValues((currentValues) => (
                      currentValues.filter((candidateValue) => candidateValue !== member.value)
                    ));
                    onChange?.((value ?? []).filter((selectedValue) => selectedValue !== member.value));
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : emptyContent ? (
        <div className={styles.emptyState}>{emptyContent}</div>
      ) : null}
    </div>
  );
}

export default function ProjectMembersPanel({
  title,
  searchLabel,
  placeholder,
  options,
  loading,
  selectedMembersLoading,
  disabled,
  notFoundContent,
  emptyContent,
  onSearch,
  removeButtonLabel,
  className,
}: ProjectMembersPanelProps) {
  const { token } = theme.useToken();
  const extendedToken = token as ExtendedProjectMembersToken;
  const tertiaryTextColor = token.colorTextTertiary ?? token.colorTextDescription ?? token.colorTextSecondary;
  const styleVars = useMemo<ProjectMembersPanelStyleVars>(() => ({
    '--project-members-panel-bg':
      extendedToken.colorFillQuaternary
      ?? token.colorBgElevated
      ?? token.colorBgContainer,
    '--project-members-panel-radius': `${token.borderRadiusLG}px`,
    '--project-members-panel-title-color': tertiaryTextColor,
    '--project-members-text-tertiary': tertiaryTextColor,
    '--project-members-remove-icon-color': extendedToken.colorIconBK ?? token.colorText,
    '--project-members-remove-icon-size': '14px',
  }), [
    extendedToken.colorFillQuaternary,
    extendedToken.colorIconBK,
    token.borderRadiusLG,
    token.colorBgContainer,
    token.colorBgElevated,
    token.colorText,
    tertiaryTextColor,
  ]);

  return (
    <aside className={[styles.memberColumn, className].filter(Boolean).join(' ')} style={styleVars}>
      <div className={styles.memberCard}>
        <div className={styles.memberCardContent}>
          <Typography.Text
            className={styles.memberPanelTitle}
            style={{ color: 'var(--project-members-panel-title-color)' }}
          >
            {title}
          </Typography.Text>

          <Form.Item
            name="projectMembers"
            label={searchLabel}
            className={styles.inlineFormItem}
          >
            <ProjectMembersField
              options={options}
              placeholder={placeholder}
              loading={loading}
              selectedMembersLoading={selectedMembersLoading}
              disabled={disabled}
              notFoundContent={notFoundContent}
              emptyContent={emptyContent}
              removeButtonLabel={removeButtonLabel}
              onSearch={onSearch}
            />
          </Form.Item>
        </div>
      </div>
    </aside>
  );
}
