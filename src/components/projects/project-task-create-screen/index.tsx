'use client';

import {
  type CSSProperties,
  type MutableRefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState } from 'react';
import { CheckOutlined } from '@/components/common/icons';
import ShiTagBasicStatus from '@/components/common/shi-tag/basic-status';
import { BasicModal } from '@/components/layout';
import {
  Button,
  Form,
  Input,
  Select,
  Tag,
  Typography,
  message,
  theme,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { useTranslations } from 'next-intl';
import MarkdownEditor from '@/components/common/markdown-editor';
import {
  DEFAULT_TEXT_LIMIT,
  getTextCounterLabel,
  isTextOverLimit,
} from '@/lib/text-limit';
import { PMS_NAME_MAX_LENGTH, isNameOverMaxLength } from '@/lib/projects/name-length';
import { resolvePmsTaskPriorityTone } from '@/lib/projects/pms-task-priority-presentation';
import { useUnsavedChangesGuard } from '@/lib/hooks/use-unsaved-changes-guard';
import type { ProjectTaskCreateScreenActions } from './actions';
import type {
  ProjectTaskCreateFormValues,
  ProjectTaskCreateScreenData,
} from './types';
import styles from './project-task-create-screen.module.css';

type ProjectTaskCreateScreenProps = {
  data: ProjectTaskCreateScreenData;
  actions: ProjectTaskCreateScreenActions;
  variant?: 'page' | 'drawer';
  onRegisterCancelHandler?: (handler: (() => void) | null) => void;
};

type FieldLabelProps = {
  label: string;
  required?: boolean;
};

const { Title } = Typography;

function FieldLabel({ label, required = false }: FieldLabelProps) {
  return (
    <span className={styles.formLabel}>
      {required ? <span className={styles.requiredMark}>*</span> : null}
      {label}
    </span>
  );
}

const toSelectOptions = (
  options: ProjectTaskCreateScreenData['projectOptions'],
) => {
  return options.map((option) => ({
    label: option.label,
    value: option.value,
    disabled: option.disabled,
  }));
};

const normalizeTextValue = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed || undefined;
};

const normalizeAssigneeValue = (value?: string | string[]) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => item.trim())
      .filter(Boolean);
  }

  const normalized = normalizeTextValue(value);
  return normalized ? [normalized] : [];
};

const isSameAssigneeValue = (
  left?: string | string[],
  right?: string | string[],
) => {
  const normalizedLeft = normalizeAssigneeValue(left);
  const normalizedRight = normalizeAssigneeValue(right);

  if (normalizedLeft.length !== normalizedRight.length) {
    return false;
  }

  return normalizedLeft.every((value, index) => value === normalizedRight[index]);
};

const getSelectPopupContainer = (trigger: HTMLElement) =>
  trigger.parentElement ?? document.body;

const matchesSelectSearch = (
  inputValue: string,
  option?: { label?: unknown; value?: unknown },
) => {
  const normalizedInput = inputValue.trim().toLowerCase();
  if (!normalizedInput) {
    return true;
  }

  const normalizedLabel = String(option?.label ?? '').toLowerCase();
  const normalizedValue = String(option?.value ?? '').toLowerCase();
  return normalizedLabel.includes(normalizedInput) || normalizedValue.includes(normalizedInput);
};

type PageUnsavedChangesGuardProps = {
  hasUnsavedChanges: () => boolean;
  allowNavigationRef: MutableRefObject<boolean>;
  openLeaveConfirm: (onConfirm: () => void | Promise<void>, onCancel?: () => void) => void;
  onError: (error: unknown) => void;
  onLeave: () => void | Promise<void>;
};

function PageUnsavedChangesGuard({
  hasUnsavedChanges,
  allowNavigationRef,
  openLeaveConfirm,
  onError,
  onLeave,
}: PageUnsavedChangesGuardProps) {
  useUnsavedChangesGuard({
    hasUnsavedChanges,
    allowNavigationRef,
    openLeaveConfirm,
    onError,
    popState: {
      mode: 'cancelAction',
      stateKey: 'projectTaskCreateGuard',
      onLeave,
    },
  });

  return null;
}

export default function ProjectTaskCreateScreen({
  data,
  actions,
  variant = 'page',
  onRegisterCancelHandler,
}: ProjectTaskCreateScreenProps) {
  const [form] = Form.useForm<ProjectTaskCreateFormValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [isCreateConfirmOpen, setIsCreateConfirmOpen] = useState(false);
  const [pendingSubmitValues, setPendingSubmitValues] = useState<ProjectTaskCreateFormValues | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const t = useTranslations('repository.projectPage.taskCreate');
  const tCommon = useTranslations('common');
  const { token } = theme.useToken();

  const projectId = Form.useWatch('projectId', form);
  const taskType = Form.useWatch('taskType', form);
  const progressStatus = Form.useWatch('progressStatus', form);
  const taskName = Form.useWatch('taskName', form);
  const assigneeId = Form.useWatch('assigneeId', form);
  const priority = Form.useWatch('priority', form);
  const description = Form.useWatch('description', form);
  const descriptionValue = description ?? '';
  const isDescriptionOverLimit = isTextOverLimit(descriptionValue, DEFAULT_TEXT_LIMIT);
  const descriptionCounterLabel = getTextCounterLabel(descriptionValue, DEFAULT_TEXT_LIMIT);

  const submitRedirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousProjectIdRef = useRef<string | undefined>(undefined);
  const allowNavigationRef = useRef(false);
  const leaveConfirmActionRef = useRef<(() => Promise<void> | void) | null>(null);
  const leaveConfirmCancelRef = useRef<(() => void) | null>(null);
  const cancelHandlerRef = useRef<() => void>(() => {});
  const isDrawerVariant = variant === 'drawer';

  const hasRequiredFields = Boolean(
    projectId
    && taskType
    && progressStatus
    && taskName?.trim(),
  );
  const initialValues = data.initialValues;
  const isAssigneeDirty = !isSameAssigneeValue(assigneeId, initialValues?.assigneeId);
  const isFormDirty = (
    isAssigneeDirty
    || [
      [normalizeTextValue(projectId), normalizeTextValue(initialValues?.projectId)],
      [normalizeTextValue(taskType), normalizeTextValue(initialValues?.taskType)],
      [normalizeTextValue(progressStatus), normalizeTextValue(initialValues?.progressStatus)],
      [normalizeTextValue(taskName), normalizeTextValue(initialValues?.taskName)],
      [normalizeTextValue(priority), normalizeTextValue(initialValues?.priority)],
      [normalizeTextValue(description), normalizeTextValue(initialValues?.description)],
    ].some(([currentValue, initialValue]) => currentValue !== initialValue)
  );
  const hasUnsavedChanges = useCallback(() => isFormDirty, [isFormDirty]);
  const submitSuccessMessage = data.submitSuccessMessage ?? t('messages.submitSuccess');
  const submitFailedMessage = data.submitFailedMessage ?? t('messages.submitFailed');
  const submitConfirmTitle = data.submitConfirmTitle ?? t('messages.createConfirmTitle');
  const submitConfirmDescription = data.submitConfirmDescription ?? t('messages.createConfirmDescription');
  const submitConfirmOkText = data.submitConfirmOkText ?? t('messages.createConfirmOkText');
  const submitButtonLabel = data.submitButtonLabel ?? tCommon('create');
  const shouldConfirmBeforeSubmit = data.requireSubmitConfirm ?? isDrawerVariant;
  const isSubmitDisabled = !hasRequiredFields || isSubmitting || data.isSubmitting === true;

  const projectOptions = useMemo(
    () => toSelectOptions(data.projectOptions),
    [data.projectOptions],
  );

  const taskTypeOptions = useMemo(
    () => toSelectOptions(data.taskTypeOptions),
    [data.taskTypeOptions],
  );

  const progressStatusOptions = useMemo(
    () => toSelectOptions(data.progressStatusOptions),
    [data.progressStatusOptions],
  );

  const priorityOptions = useMemo(
    () => data.priorityOptions.map((option) => ({
      label: (
        <ShiTagBasicStatus
          value={option.label}
          tone={resolvePmsTaskPriorityTone(option.value)}
        />
      ),
      value: option.value,
      disabled: option.disabled,
    })),
    [data.priorityOptions],
  );

  const assigneeOptions = useMemo(
    () => toSelectOptions(data.assigneeOptions),
    [data.assigneeOptions],
  );
  const assigneeTagLabelByValue = useMemo(
    () => new Map(
      data.assigneeOptions.map((option) => [
        String(option.value),
        option.tagLabel ?? option.label,
      ] as const),
    ),
    [data.assigneeOptions],
  );

  const taskCreateBackground = isDrawerVariant
    ? (token.colorBgElevated ?? token.colorBgContainer)
    : token.colorBgContainer;

  const screenStyle = useMemo<CSSProperties>(() => ({
    ['--task-create-bg' as string]: taskCreateBackground,
    ['--task-create-text-primary' as string]: token.colorText,
    ['--task-create-text-secondary' as string]: token.colorTextSecondary,
    ['--task-create-text-tertiary' as string]: token.colorTextTertiary,
    ['--task-create-text-disabled' as string]: token.colorTextDisabled,
    ['--task-create-border' as string]: token.colorBorder,
    ['--task-create-border-secondary' as string]: token.colorBorderSecondary,
    ['--task-create-fill-secondary' as string]: token.colorFillSecondary,
    ['--task-create-primary' as string]: token.colorPrimary,
    ['--task-create-primary-bg' as string]: token.colorPrimaryBg,
    ['--task-create-error' as string]: token.colorError,
    ['--task-create-shadow' as string]: token.boxShadowSecondary,
  }), [taskCreateBackground, token]);

  useEffect(() => {
    const normalizedProjectId = projectId?.trim() || undefined;
    void actions.onProjectChange(normalizedProjectId);

    if (previousProjectIdRef.current && previousProjectIdRef.current !== normalizedProjectId) {
      form.setFieldValue('progressStatus', undefined);
      form.setFieldValue('assigneeId', undefined);
    }

    previousProjectIdRef.current = normalizedProjectId;
  }, [actions, form, projectId]);

  useEffect(() => {
    return () => {
      if (submitRedirectTimerRef.current) {
        clearTimeout(submitRedirectTimerRef.current);
      }
    };
  }, []);

  const openLeaveConfirm = useCallback((onConfirm: () => void | Promise<void>, onCancel?: () => void) => {
    leaveConfirmActionRef.current = onConfirm;
    leaveConfirmCancelRef.current = onCancel ?? null;
    setIsLeaveConfirmOpen(true);
  }, []);

  const handleLeaveConfirmCancel = useCallback(() => {
    leaveConfirmCancelRef.current?.();
    leaveConfirmActionRef.current = null;
    leaveConfirmCancelRef.current = null;
    setIsLeaveConfirmOpen(false);
  }, []);

  const executeNavigationAction = useCallback(async (runner: () => Promise<void> | void) => {
    const currentUrl = typeof window === 'undefined' ? '' : window.location.href;
    allowNavigationRef.current = true;

    try {
      await runner();
      window.setTimeout(() => {
        if (window.location.href === currentUrl) {
          allowNavigationRef.current = false;
        }
      }, 0);
    } catch (error) {
      allowNavigationRef.current = false;
      throw error;
    }
  }, []);

  const handleLeaveConfirmOk = useCallback(() => {
    const runner = leaveConfirmActionRef.current;
    leaveConfirmActionRef.current = null;
    leaveConfirmCancelRef.current = null;
    setIsLeaveConfirmOpen(false);

    if (!runner) {
      return;
    }

    void executeNavigationAction(runner).catch((error: unknown) => {
      allowNavigationRef.current = false;
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [executeNavigationAction, messageApi, t]);

  const runNavigationAction = useCallback((runner: () => Promise<void> | void) => {
    if (hasUnsavedChanges()) {
      openLeaveConfirm(() => executeNavigationAction(runner));
      return;
    }

    void executeNavigationAction(runner).catch((error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [executeNavigationAction, hasUnsavedChanges, messageApi, openLeaveConfirm, t]);

  const handleCancel = useCallback(() => {
    runNavigationAction(actions.onCancel);
  }, [actions.onCancel, runNavigationAction]);

  cancelHandlerRef.current = handleCancel;

  useEffect(() => {
    if (!onRegisterCancelHandler) {
      return;
    }

    onRegisterCancelHandler(() => {
      cancelHandlerRef.current();
    });

    return () => {
      onRegisterCancelHandler(null);
    };
  }, [handleCancel, onRegisterCancelHandler]);

  const runSubmit = async (values: ProjectTaskCreateFormValues) => {
    setIsSubmitting(true);
    try {
      await actions.onSubmit(values);
      if (isDrawerVariant) {
        void message.success(submitSuccessMessage);
      }

      if (submitRedirectTimerRef.current) {
        clearTimeout(submitRedirectTimerRef.current);
      }

      allowNavigationRef.current = true;
      submitRedirectTimerRef.current = setTimeout(() => {
        void Promise.resolve(actions.onSuccess()).catch((error: unknown) => {
          allowNavigationRef.current = false;
          const errorMessage = error instanceof Error ? error.message : submitFailedMessage;
          messageApi.error(errorMessage);
        });
      }, 120);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : submitFailedMessage;
      messageApi.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateConfirmCancel = () => {
    setPendingSubmitValues(null);
    setIsCreateConfirmOpen(false);
  };

  const handleCreateConfirmOk = async () => {
    if (!pendingSubmitValues) {
      return;
    }

    const nextValues = pendingSubmitValues;
    setPendingSubmitValues(null);
    setIsCreateConfirmOpen(false);
    await runSubmit(nextValues);
  };

  const handleFinish = (values: ProjectTaskCreateFormValues) => {
    if (!shouldConfirmBeforeSubmit) {
      void runSubmit(values);
      return;
    }

    setPendingSubmitValues(values);
    setIsCreateConfirmOpen(true);
  };

  const projectField = (
    <Form.Item
      name='projectId'
      label={<FieldLabel label={t('projectLabel')} required />}
      rules={[{ required: true, message: t('validation.projectRequired') }]}
    >
      <Select
        className={styles.select}
        placeholder={t('projectPlaceholder')}
        disabled={data.disableProjectSelection}
        options={projectOptions}
        popupMatchSelectWidth={false}
        listHeight={180}
        menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
        classNames={{ popup: { root: styles.selectPopupWide } }}
      />
    </Form.Item>
  );

  const taskTypeField = (
    <Form.Item
      name='taskType'
      label={<FieldLabel label={t('taskTypeLabel')} required />}
      rules={[{ required: true, message: t('validation.taskTypeRequired') }]}
    >
      <Select
        className={styles.select}
        placeholder={t('taskTypePlaceholder')}
        options={taskTypeOptions}
        popupMatchSelectWidth={false}
        listHeight={180}
        menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
        classNames={{ popup: { root: styles.selectPopupCompact } }}
      />
    </Form.Item>
  );

  const progressStatusField = (
    <Form.Item
      name='progressStatus'
      label={<FieldLabel label={t('progressStatusLabel')} required />}
      rules={[{ required: true, message: t('validation.progressStatusRequired') }]}
    >
      <Select
        className={styles.select}
        placeholder={t('progressStatusPlaceholder')}
        options={progressStatusOptions}
        popupMatchSelectWidth={false}
        listHeight={180}
        menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
        classNames={{ popup: { root: styles.selectPopupCompact } }}
      />
    </Form.Item>
  );

  const taskNameField = (
    <Form.Item
      name='taskName'
      label={<FieldLabel label={t('taskNameLabel')} required />}
      rules={[
        { required: true, message: t('validation.taskNameRequired') },
        { whitespace: true, message: t('validation.taskNameRequired') },
        {
          validator: async (_, value) => {
            if (typeof value !== 'string' || value.length === 0) {
              return;
            }

            if (isNameOverMaxLength(value, PMS_NAME_MAX_LENGTH)) {
              throw new Error(t('validation.taskNameMaxLength'));
            }
          },
        },
      ]}
    >
      <Input
        className={styles.input}
        placeholder={t('taskNamePlaceholder')}
      />
    </Form.Item>
  );

  const descriptionField = (
    <Form.Item
      name='description'
      label={<FieldLabel label={t('descriptionLabel')} />}
    >
      <div className={styles.descriptionField}>
        <MarkdownEditor
          value={description}
          placeholder={t('descriptionPlaceholder')}
          className={styles.markdownEditor}
          maxLength={DEFAULT_TEXT_LIMIT}
          actions={{
            onChange: (nextMarkdown) => {
              form.setFields([{ name: 'description', touched: true, value: nextMarkdown }]);
            },
          }}
        />
        <div className={`${styles.descriptionCounter} ${isDescriptionOverLimit ? styles.descriptionCounterError : ''}`}>
          {descriptionCounterLabel}
        </div>
      </div>
    </Form.Item>
  );

  const assigneeField = (
    <Form.Item
      name='assigneeId'
      label={<FieldLabel label={t('assigneeLabel')} />}
    >
      <Select
        mode={data.enableMultipleAssignees ? 'multiple' : undefined}
        maxTagCount={data.enableMultipleAssignees ? 'responsive' : undefined}
        allowClear={data.matchMrApproverExperience === true}
        showSearch={data.matchMrApproverExperience === true}
        className={[
          styles.select,
          data.matchMrApproverExperience === true ? styles.assigneeSelect : '',
          data.enableMultipleAssignees && data.matchMrApproverExperience !== true ? styles.multiSelect : '',
        ].filter(Boolean).join(' ')}
        placeholder={t('assigneePlaceholder')}
        options={assigneeOptions}
        popupMatchSelectWidth={false}
        listHeight={180}
        getPopupContainer={data.matchMrApproverExperience === true ? getSelectPopupContainer : undefined}
        filterOption={data.matchMrApproverExperience === true
          ? ((inputValue, option) => matchesSelectSearch(inputValue, option))
          : undefined}
        tagRender={data.matchMrApproverExperience === true
          ? ({ value, label, closable, onClose }) => (
            <Tag
              closable={closable}
              onClose={onClose}
              onMouseDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              style={{ marginInlineEnd: 4 }}
            >
              {assigneeTagLabelByValue.get(String(value)) ?? label}
            </Tag>
          )
          : undefined}
        menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
        classNames={{
          popup: {
            root: data.matchMrApproverExperience === true
              ? styles.assigneeSelectPopup
              : styles.selectPopupWide,
          },
        }}
      />
    </Form.Item>
  );

  const priorityField = (
    <Form.Item
      name='priority'
      label={<FieldLabel label={t('priorityLabel')} />}
    >
      <Select
        className={styles.select}
        placeholder={t('priorityPlaceholder')}
        options={priorityOptions}
        popupMatchSelectWidth={false}
        listHeight={180}
        menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
        classNames={{ popup: { root: styles.selectPopupCompact } }}
      />
    </Form.Item>
  );

  return (
    <div
      className={[
        styles.screen,
        isDrawerVariant ? styles.screenDrawer : styles.screenPage,
      ].join(' ')}
      style={screenStyle}
    >
      {!isDrawerVariant ? (
        <PageUnsavedChangesGuard
          hasUnsavedChanges={hasUnsavedChanges}
          allowNavigationRef={allowNavigationRef}
          openLeaveConfirm={openLeaveConfirm}
          onError={(error) => {
            const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
            messageApi.error(errorMessage);
          }}
          onLeave={actions.onCancel}
        />
      ) : null}

      {contextHolder}

      <div
        className={[
          styles.contentArea,
          isDrawerVariant ? styles.contentAreaDrawer : `${styles.contentAreaPage} content-1064-fixed`,
        ].join(' ')}
      >
        {!isDrawerVariant ? (
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} className={styles.breadcrumb} />
        ) : null}

        {!isDrawerVariant ? (
          <header className={styles.headerArea}>
            <Title level={2} className={styles.title}>{data.title}</Title>
            <p className={styles.description}>{data.description}</p>
          </header>
        ) : null}

        <Form<ProjectTaskCreateFormValues>
          form={form}
          layout='vertical'
          requiredMark={false}
          initialValues={data.initialValues}
          className={[
            styles.form,
            isDrawerVariant ? styles.formDrawer : '',
          ].filter(Boolean).join(' ')}
          onFinish={handleFinish}
        >
          <div
            className={[
              styles.formColumns,
              isDrawerVariant ? styles.formColumnsDrawer : '',
            ].filter(Boolean).join(' ')}
          >
            <section
              className={[
                styles.leftColumn,
                isDrawerVariant ? styles.leftColumnDrawer : '',
              ].filter(Boolean).join(' ')}
            >
              {isDrawerVariant ? (
                <>
                  <div className={styles.formSection}>
                    {projectField}
                    {taskNameField}
                    {descriptionField}
                  </div>

                  <div className={styles.sectionDivider} />

                  <div className={styles.formSection}>
                    {taskTypeField}
                    {progressStatusField}
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.formSection}>
                    {projectField}
                    {taskNameField}
                    {descriptionField}
                  </div>

                  <div className={styles.sectionDivider} />

                  <div className={styles.formSection}>
                    {taskTypeField}
                    {progressStatusField}
                  </div>
                </>
              )}
            </section>

            <div className={styles.verticalDivider} />

            <aside
              className={[
                styles.rightColumn,
                isDrawerVariant ? styles.rightColumnDrawer : '',
              ].filter(Boolean).join(' ')}
            >
              <div className={styles.formSection}>
                {assigneeField}
                {priorityField}
              </div>
            </aside>
          </div>

          <div
            className={[
              styles.actionArea,
              isDrawerVariant ? styles.actionAreaDrawer : '',
            ].filter(Boolean).join(' ')}
          >
            <Button
              size='large'
              type='default'
              className={[
                styles.actionButton,
                isDrawerVariant ? styles.actionButtonDrawer : '',
              ].filter(Boolean).join(' ')}
              onClick={handleCancel}
            >
              {tCommon('cancel')}
            </Button>
            <Button
              size='large'
              type='primary'
              htmlType='submit'
              className={[
                styles.actionButton,
                isDrawerVariant ? styles.actionButtonDrawer : '',
              ].filter(Boolean).join(' ')}
              loading={isSubmitting}
              disabled={isSubmitDisabled}
            >
              {submitButtonLabel}
            </Button>
          </div>
        </Form>
      </div>

      <BasicModal
        open={isLeaveConfirmOpen}
        title={t('messages.cancelConfirmTitle')}
        onCancel={handleLeaveConfirmCancel}
        maskClosable={false}
        footer={(
          <>
            <BasicModal.CancelButton
              key='cancel'
            onClick={handleLeaveConfirmCancel}
            >
              {tCommon('cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton
              key='leave'
              onClick={() => {
                void handleLeaveConfirmOk();
              }}
            >
              {t('messages.cancelConfirmOkText')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        {t('messages.cancelConfirmDescription')}
      </BasicModal>

      {shouldConfirmBeforeSubmit ? (
        <BasicModal
          open={isCreateConfirmOpen}
          title={submitConfirmTitle}
          onCancel={handleCreateConfirmCancel}
          maskClosable={false}
          footer={(
            <>
              <BasicModal.CancelButton key='cancel' onClick={handleCreateConfirmCancel}>
                {tCommon('cancel')}
              </BasicModal.CancelButton>
              <BasicModal.ConfirmButton
                key='create'
                onClick={() => {
                  void handleCreateConfirmOk();
                }}
              >
                {submitConfirmOkText}
              </BasicModal.ConfirmButton>
            </>
          )}
        >
          {submitConfirmDescription}
        </BasicModal>
      ) : null}
    </div>
  );
}
