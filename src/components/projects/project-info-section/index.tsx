'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { Button, DatePicker, Form, Input, Select, Switch, Typography, theme } from 'antd';
import type { Rule } from 'antd/es/form';
import { CalendarOutlined, DownOutlined, UpOutlined } from '@/components/common/icons';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import styles from './project-info-section.module.css';

type SelectOption = {
  value: string;
  label: string;
};

type ButtonComponentTokens = {
  defaultColor?: string;
};

type ProjectInfoSectionProps = {
  sectionTitle: string;
  itbpiProjectLabel: string;
  itbpiProjectCaption: string;
  itbpiProjectPlaceholder: string;
  itbpiProjectOptions: SelectOption[];
  isItbpiProjectDisabled?: boolean;
  isItbpiProjectLoading?: boolean;
  onChangeItbpiProject?: (value?: string) => void;
  projectNameLabel: string;
  projectNamePlaceholder: string;
  projectNameDisabled?: boolean;
  projectStartDateLabel: string;
  projectStartDatePlaceholder: string;
  projectStartDateDisabled?: boolean;
  projectEndDateLabel: string;
  projectEndDatePlaceholder: string;
  projectEndDateDisabled?: boolean;
  projectIdLabel: string;
  projectIdPlaceholder: string;
  projectIdExtra?: ReactNode;
  projectIdSuffix?: ReactNode;
  projectIdReadOnly?: boolean;
  projectIdDisabled?: boolean;
  projectIdInputValue?: string;
  onChangeProjectId?: (value: string) => void;
  showGenerateProjectIdButton?: boolean;
  generateProjectIdButtonLabel?: string;
  onGenerateProjectId?: () => void;
  isGenerateProjectIdDisabled?: boolean;
  showCheckProjectIdButton?: boolean;
  checkProjectIdButtonLabel?: string;
  onCheckProjectId?: () => void;
  isCheckingProjectId?: boolean;
  isCheckProjectIdDisabled?: boolean;
  projectDescriptionLabel: string;
  projectDescriptionPlaceholder: string;
  kanbanTemplateLabel: string;
  kanbanTemplateCaption: string;
  kanbanTemplatePlaceholder: string;
  kanbanTemplateOptions: SelectOption[];
  isKanbanTemplateDisabled?: boolean;
  mattermostLabel: string;
  mattermostCaption: string;
  noDataLabel: string;
  projectNameRules?: Rule[];
  projectStartDateRules?: Rule[];
  projectEndDateRules?: Rule[];
  projectIdRules?: Rule[];
  showCustomRequiredMark?: boolean;
};

const hasRequiredRule = (rules?: Rule[]) => (
  rules?.some((rule) => typeof rule === 'object' && 'required' in rule && rule.required === true) ?? false
);

const renderFieldLabel = (label: ReactNode, required = false) => (
  <span className={styles.fieldLabel}>
    {required ? <span className={styles.requiredMark}>*</span> : null}
    {label}
  </span>
);

export default function ProjectInfoSection({
  sectionTitle,
  itbpiProjectLabel,
  itbpiProjectCaption,
  itbpiProjectPlaceholder,
  itbpiProjectOptions,
  isItbpiProjectDisabled,
  isItbpiProjectLoading,
  onChangeItbpiProject,
  projectNameLabel,
  projectNamePlaceholder,
  projectNameDisabled,
  projectStartDateLabel,
  projectStartDatePlaceholder,
  projectStartDateDisabled,
  projectEndDateLabel,
  projectEndDatePlaceholder,
  projectEndDateDisabled,
  projectIdLabel,
  projectIdPlaceholder,
  projectIdExtra,
  projectIdSuffix,
  projectIdReadOnly,
  projectIdDisabled,
  projectIdInputValue,
  onChangeProjectId,
  showGenerateProjectIdButton,
  generateProjectIdButtonLabel,
  onGenerateProjectId,
  isGenerateProjectIdDisabled,
  showCheckProjectIdButton,
  checkProjectIdButtonLabel,
  onCheckProjectId,
  isCheckingProjectId,
  isCheckProjectIdDisabled,
  projectDescriptionLabel,
  projectDescriptionPlaceholder,
  kanbanTemplateLabel,
  kanbanTemplateCaption,
  kanbanTemplatePlaceholder,
  kanbanTemplateOptions,
  isKanbanTemplateDisabled,
  mattermostLabel,
  mattermostCaption,
  noDataLabel,
  projectNameRules,
  projectStartDateRules,
  projectEndDateRules,
  projectIdRules,
  showCustomRequiredMark = true,
}: ProjectInfoSectionProps) {
  const { token } = theme.useToken();
  const { resolvedThemeMode } = useThemeOverride();
  const buttonComponentTokens: ButtonComponentTokens = resolvedThemeMode === 'dark'
    ? darkFigmaTokens.components.Button
    : lightFigmaTokens.components.Button;
  const selectSuffixIconColor = buttonComponentTokens.defaultColor ?? token.colorText;
  const [isItbpiProjectSelectOpen, setIsItbpiProjectSelectOpen] = useState(false);
  const [isKanbanTemplateSelectOpen, setIsKanbanTemplateSelectOpen] = useState(false);
  const itbpiProjectSuffixIcon = useMemo(() => (
    isItbpiProjectSelectOpen
      ? <UpOutlined style={{ fontSize: 16, color: selectSuffixIconColor }} />
      : <DownOutlined style={{ fontSize: 16, color: selectSuffixIconColor }} />
  ), [isItbpiProjectSelectOpen, selectSuffixIconColor]);
  const kanbanTemplateSuffixIcon = useMemo(() => (
    isKanbanTemplateSelectOpen
      ? <UpOutlined style={{ fontSize: 16, color: selectSuffixIconColor }} />
      : <DownOutlined style={{ fontSize: 16, color: selectSuffixIconColor }} />
  ), [isKanbanTemplateSelectOpen, selectSuffixIconColor]);
  const datePickerSuffixIcon = <CalendarOutlined color="var(--ant-color-text, #0d121a)" />;

  return (
    <div className={styles.projectInfoSection}>
      <Typography.Title level={5} className={styles.sectionTitle}>
        {sectionTitle}
      </Typography.Title>

      <div className={styles.fieldSection}>
        <div className={styles.fieldHeaderBlock}>
          <Typography.Text strong>{itbpiProjectLabel}</Typography.Text>
          <Typography.Text type="secondary">
            {itbpiProjectCaption}
          </Typography.Text>
        </div>

        <Form.Item
          className={`${styles.fieldWithoutLabel} ${styles.fieldSectionItem}`}
          name="itbpiProject"
        >
          <Select
            showSearch
            allowClear
            disabled={isItbpiProjectDisabled === true}
            optionFilterProp="label"
            options={itbpiProjectOptions}
            loading={isItbpiProjectLoading === true}
            placeholder={itbpiProjectPlaceholder}
            notFoundContent={noDataLabel}
            suffixIcon={itbpiProjectSuffixIcon}
            onOpenChange={setIsItbpiProjectSelectOpen}
            onChange={onChangeItbpiProject}
          />
        </Form.Item>
      </div>

      <div className={styles.fieldSection}>
        <Form.Item
          className={styles.fieldSectionItem}
          name="projectName"
          label={renderFieldLabel(
            projectNameLabel,
            showCustomRequiredMark && hasRequiredRule(projectNameRules),
          )}
          rules={projectNameRules}
        >
          <Input
            placeholder={projectNamePlaceholder}
            disabled={projectNameDisabled}
          />
        </Form.Item>
      </div>

      <div className={styles.fieldSection}>
        <div className={styles.dateFields}>
          <div className={styles.dateField}>
            <Form.Item
              className={styles.fieldSectionItem}
              name="projectStartDate"
              label={projectStartDateLabel}
              rules={projectStartDateRules}
            >
              <DatePicker
                format="YYYY-MM-DD"
                placeholder={projectStartDatePlaceholder}
                className={styles.fullWidthControl}
                disabled={projectStartDateDisabled}
                suffixIcon={datePickerSuffixIcon}
              />
            </Form.Item>
          </div>

          <div className={styles.dateField}>
            <Form.Item
              className={styles.fieldSectionItem}
              name="projectEndDate"
              label={projectEndDateLabel}
              rules={projectEndDateRules}
            >
              <DatePicker
                format="YYYY-MM-DD"
                placeholder={projectEndDatePlaceholder}
                className={styles.fullWidthControl}
                disabled={projectEndDateDisabled}
                suffixIcon={datePickerSuffixIcon}
              />
            </Form.Item>
          </div>
        </div>
      </div>

      <div className={styles.fieldSection}>
        <div className={styles.projectIdRow}>
        <Form.Item
          className={`${styles.projectIdMain} ${styles.fieldSectionItem}`}
          name="projectId"
          label={renderFieldLabel(
            projectIdLabel,
            showCustomRequiredMark && hasRequiredRule(projectIdRules),
          )}
          extra={projectIdExtra}
          rules={projectIdRules}
        >
            <Input
              maxLength={30}
              value={projectIdInputValue}
              placeholder={projectIdPlaceholder}
              readOnly={projectIdReadOnly}
              disabled={projectIdDisabled}
              suffix={projectIdSuffix}
              onChange={(event) => {
                onChangeProjectId?.(event.target.value);
              }}
            />
          </Form.Item>

          {showGenerateProjectIdButton ? (
            <div className={styles.projectIdActionColumn}>
              <Button
                block
                disabled={isGenerateProjectIdDisabled}
                onClick={onGenerateProjectId}
              >
                {generateProjectIdButtonLabel}
              </Button>
            </div>
          ) : null}

          {showCheckProjectIdButton ? (
            <div className={styles.projectIdActionColumn}>
              <Button
                block
                loading={isCheckingProjectId}
                disabled={isCheckProjectIdDisabled}
                onClick={onCheckProjectId}
              >
                {checkProjectIdButtonLabel}
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <div className={styles.fieldSection}>
        <Form.Item
          className={styles.fieldSectionItem}
          name="projectDescription"
          label={projectDescriptionLabel}
        >
          <Input
            maxLength={500}
            placeholder={projectDescriptionPlaceholder}
          />
        </Form.Item>
      </div>

      <div className={styles.fieldSection}>
        <Form.Item
          className={styles.fieldSectionItem}
          name="kanbanTemplate"
          label={kanbanTemplateLabel}
          extra={<Typography.Text type="secondary">{kanbanTemplateCaption}</Typography.Text>}
        >
          <Select
            showSearch
            allowClear
            disabled={isKanbanTemplateDisabled}
            optionFilterProp="label"
            options={kanbanTemplateOptions}
            placeholder={kanbanTemplatePlaceholder}
            notFoundContent={noDataLabel}
            suffixIcon={kanbanTemplateSuffixIcon}
            onOpenChange={setIsKanbanTemplateSelectOpen}
          />
        </Form.Item>
      </div>

      <div className={`${styles.fieldSection} ${styles.fieldSectionLast}`}>
        <div className={styles.mattermostRow}>
          <div className={styles.mattermostText}>
            <Typography.Text strong>{mattermostLabel}</Typography.Text>
            <Typography.Text type="secondary">
              {mattermostCaption}
            </Typography.Text>
            <Form.Item
              name="useMattermost"
              valuePropName="checked"
              className={styles.inlineFormItem}
            >
              <Switch />
            </Form.Item>
          </div>
        </div>
      </div>
    </div>
  );
}
