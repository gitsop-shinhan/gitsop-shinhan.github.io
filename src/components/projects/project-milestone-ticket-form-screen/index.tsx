'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState } from 'react';
import type { CSSProperties } from 'react';
import {
  Button,
  Form,
  Input,
  Result,
  Select,
  Typography,
  message,
  theme,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { CheckOutlined } from '@/components/common/icons';
import { BasicModal } from '@/components/layout';
import MarkdownEditor from '@/components/common/markdown-editor';
import { useTranslations } from 'next-intl';
import { useUnsavedChangesGuard } from '@/lib/hooks/use-unsaved-changes-guard';
import { PMS_NAME_MAX_LENGTH, isNameOverMaxLength } from '@/lib/projects/name-length';
import type { ProjectMilestoneTicketFormScreenActions } from './actions';
import type {
  ProjectMilestoneTicketFormOption,
  ProjectMilestoneTicketFormScreenData,
  ProjectMilestoneTicketFormValues,
} from './types';
import styles from './project-milestone-ticket-form-screen.module.css';

type ProjectMilestoneTicketFormScreenProps = {
  data: ProjectMilestoneTicketFormScreenData;
  actions: ProjectMilestoneTicketFormScreenActions;
};

const { Title, Text } = Typography;

const isFormValidationError = (error: unknown) => {
  return typeof error === 'object' && error !== null && 'errorFields' in error;
};

const serializeValues = (values: Partial<ProjectMilestoneTicketFormValues>) => {
  return JSON.stringify({
    projectId: values.projectId ?? '',
    title: values.title ?? '',
    description: values.description ?? '',
    ticketType: values.ticketType ?? '',
    progressStatus: values.progressStatus ?? '',
    priority: values.priority ?? '',
    assigneeIds: values.assigneeIds ?? [],
  });
};

const toSelectOptions = (options: ProjectMilestoneTicketFormOption[]) => {
  return options.map((option) => ({
    value: option.value,
    label: option.label,
    title: option.secondaryLabel,
  }));
};

export default function ProjectMilestoneTicketFormScreen({
  data,
  actions,
}: ProjectMilestoneTicketFormScreenProps) {
  const [form] = Form.useForm<ProjectMilestoneTicketFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const { token } = theme.useToken();
  const t = useTranslations('repository.projectPage.milestoneTicketForm');
  const tCommon = useTranslations('common');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const allowNavigationRef = useRef(false);
  const initialValuesRef = useRef('');
  const leaveConfirmActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const leaveConfirmCancelRef = useRef<(() => void) | null>(null);

  const watchedProjectId = Form.useWatch('projectId', form);
  const watchedTitle = Form.useWatch('title', form);
  const watchedDescription = Form.useWatch('description', form);
  const watchedTicketType = Form.useWatch('ticketType', form);
  const watchedProgressStatus = Form.useWatch('progressStatus', form);

  const projectOptions = useMemo(() => toSelectOptions(data.projectOptions), [data.projectOptions]);
  const ticketTypeOptions = useMemo(() => toSelectOptions(data.ticketTypeOptions), [data.ticketTypeOptions]);
  const progressStatusOptions = useMemo(() => toSelectOptions(data.progressStatusOptions), [data.progressStatusOptions]);
  const priorityOptions = useMemo(() => toSelectOptions(data.priorityOptions), [data.priorityOptions]);
  const assigneeOptions = useMemo(() => toSelectOptions(data.assigneeOptions), [data.assigneeOptions]);

  useEffect(() => {
    const serialized = serializeValues(data.initialValues ?? {});
    if (serialized === initialValuesRef.current) {
      return;
    }

    form.setFieldsValue(data.initialValues ?? {});
    initialValuesRef.current = serialized;
    setIsFormDirty(false);
  }, [data.initialValues, form]);

  useEffect(() => {
    void actions.onProjectChange(watchedProjectId?.trim() || undefined);
  }, [actions, watchedProjectId]);

  const screenStyle = useMemo(() => ({
    '--milestone-ticket-form-error': token.colorError,
    '--milestone-ticket-form-option-meta': token.colorTextTertiary,
  } as CSSProperties), [token]);

  const updateDirtyState = useCallback(() => {
    const serialized = serializeValues(form.getFieldsValue(true));
    setIsFormDirty(serialized !== initialValuesRef.current);
  }, [form]);

  const hasUnsavedChanges = useCallback(() => isFormDirty, [isFormDirty]);

  const openLeaveConfirm = useCallback((onConfirm: () => void | Promise<void>, onCancel?: () => void) => {
    leaveConfirmActionRef.current = onConfirm;
    leaveConfirmCancelRef.current = onCancel ?? null;
    setIsLeaveConfirmOpen(true);
  }, []);

  const handleCloseLeaveConfirm = useCallback(() => {
    leaveConfirmCancelRef.current?.();
    leaveConfirmActionRef.current = null;
    leaveConfirmCancelRef.current = null;
    setIsLeaveConfirmOpen(false);
  }, []);

  const handleConfirmLeave = useCallback(() => {
    const nextAction = leaveConfirmActionRef.current;
    leaveConfirmActionRef.current = null;
    leaveConfirmCancelRef.current = null;
    setIsLeaveConfirmOpen(false);

    if (!nextAction) {
      return;
    }

    allowNavigationRef.current = true;
    void Promise.resolve(nextAction()).catch((error: unknown) => {
      allowNavigationRef.current = false;
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [messageApi, t]);

  useUnsavedChangesGuard({
    hasUnsavedChanges,
    allowNavigationRef,
    openLeaveConfirm,
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    },
    popState: {
      mode: 'cancelAction',
      stateKey: 'milestoneTicketFormGuard',
      onLeave: actions.onCancel,
    },
  });

  const runNavigationAction = useCallback((runner: () => Promise<void> | void) => {
    const execute = async () => {
      allowNavigationRef.current = true;

      try {
        await runner();
      } catch (error) {
        allowNavigationRef.current = false;
        throw error;
      }
    };

    if (hasUnsavedChanges()) {
      openLeaveConfirm(() => execute());
      return;
    }

    void execute().catch((error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [hasUnsavedChanges, messageApi, openLeaveConfirm, t]);

  const handleCancel = useCallback(() => {
    runNavigationAction(actions.onCancel);
  }, [actions.onCancel, runNavigationAction]);

  const hasRequiredFields = Boolean(
    watchedProjectId?.trim()
    && watchedTitle?.trim()
    && watchedTicketType
    && watchedProgressStatus,
  );

  const handleSubmit = useCallback(async () => {
    try {
      const values = await form.validateFields();
      setIsSubmitting(true);

      const result = await actions.onSubmit(values);

      allowNavigationRef.current = true;
      setIsFormDirty(false);
      initialValuesRef.current = serializeValues(values);
      messageApi.success(data.successMessage);
      await actions.onSuccess(result.ticketId);
    } catch (error) {
      if (isFormValidationError(error)) {
        return;
      }

      const errorMessage = error instanceof Error ? error.message : t('messages.submitFailed');
      messageApi.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, [actions, data.successMessage, form, messageApi, t]);

  const renderSelectOption = useCallback((option: { data: { label?: unknown; value?: unknown; title?: unknown } }) => {
    const optionLabel = typeof option.data.label === 'string'
      ? option.data.label
      : String(option.data.value ?? '');
    const optionSecondaryLabel = typeof option.data.title === 'string'
      ? option.data.title
      : undefined;

    return (
      <div className={styles.optionLabel}>
        <span className={styles.optionTitle}>{optionLabel}</span>
        {optionSecondaryLabel ? (
          <span className={styles.optionSecondaryLabel}>{optionSecondaryLabel}</span>
        ) : null}
      </div>
    );
  }, []);

  if (data.errorMessage) {
    return (
      <div className={styles.screen} style={screenStyle}>
        {contextHolder}
        <div className={`${styles.contentArea} content-1064-fixed`}>
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />
          <Result
            status='error'
            title={t('loadFailed')}
            subTitle={data.errorMessage}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.screen} style={screenStyle}>
      {contextHolder}

      <div className={`${styles.contentArea} content-1064-fixed`}>
        <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />

        <header className={styles.header}>
          <Title level={2} className={styles.title}>{data.title}</Title>
          <Text type='secondary' className={styles.description}>
            {data.description}
          </Text>
        </header>

        <Form<ProjectMilestoneTicketFormValues>
          form={form}
          layout='vertical'
          className={styles.form}
          onValuesChange={updateDirtyState}
        >
          <div className={styles.formGrid}>
            <div className={styles.formMain}>
              <Form.Item
                name='projectId'
                label={t('fields.project')}
                rules={[{ required: true, message: t('validation.projectRequired') }]}
              >
                <Select
                  disabled={data.disableProjectSelection}
                  options={projectOptions}
                  placeholder={t('placeholders.project')}
                  optionRender={renderSelectOption}
                  menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
                />
              </Form.Item>

              <Form.Item
                name='title'
                label={t('fields.title')}
                rules={[
                  { required: true, message: t('validation.titleRequired') },
                  { whitespace: true, message: t('validation.titleRequired') },
                  {
                    validator: async (_, value) => {
                      if (typeof value !== 'string' || value.length === 0) {
                        return;
                      }

                      if (isNameOverMaxLength(value, PMS_NAME_MAX_LENGTH)) {
                        throw new Error(t('validation.titleMaxLength'));
                      }
                    },
                  },
                ]}
              >
                <Input
                  placeholder={t('placeholders.title')}
                />
              </Form.Item>

              <Form.Item
                name='description'
                label={t('fields.description')}
              >
                <MarkdownEditor
                  value={watchedDescription}
                  placeholder={t('placeholders.description')}
                  className={styles.markdownEditor}
                  actions={{
                    onChange: (nextMarkdown) => {
                      form.setFields([{ name: 'description', touched: true, value: nextMarkdown }]);
                      updateDirtyState();
                    },
                  }}
                />
              </Form.Item>

              <Form.Item
                name='ticketType'
                label={t('fields.ticketType')}
                rules={[{ required: true, message: t('validation.ticketTypeRequired') }]}
              >
                <Select
                  options={ticketTypeOptions}
                  placeholder={t('placeholders.ticketType')}
                  menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
                />
              </Form.Item>

              <Form.Item
                name='progressStatus'
                label={t('fields.progressStatus')}
                rules={[{ required: true, message: t('validation.progressStatusRequired') }]}
              >
                <Select
                  options={progressStatusOptions}
                  placeholder={t('placeholders.progressStatus')}
                  menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
                />
              </Form.Item>
            </div>

            <div className={styles.formSide}>
              <Form.Item
                name='assigneeIds'
                label={t('fields.assignee')}
              >
                <Select
                  mode='multiple'
                  maxTagCount='responsive'
                  options={assigneeOptions}
                  placeholder={t('placeholders.assignee')}
                  menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
                />
              </Form.Item>

              <Form.Item
                name='priority'
                label={t('fields.priority')}
              >
                <Select
                  options={priorityOptions}
                  placeholder={t('placeholders.priority')}
                  menuItemSelectedIcon={<CheckOutlined className={styles.optionCheckIcon} />}
                />
              </Form.Item>
            </div>
          </div>

          <div className={styles.footer}>
            <Button size='large' className={styles.footerButton} onClick={handleCancel}>
              {tCommon('cancel')}
            </Button>
            <Button
              type='primary'
              size='large'
              className={styles.footerButton}
              loading={isSubmitting}
              disabled={!hasRequiredFields || !isFormDirty || isSubmitting}
              onClick={() => {
                void handleSubmit();
              }}
            >
              {data.submitButtonLabel}
            </Button>
          </div>
        </Form>
      </div>

      <BasicModal
        open={isLeaveConfirmOpen}
        title={t('messages.cancelConfirmTitle')}
        onCancel={handleCloseLeaveConfirm}
        footer={[
          <BasicModal.CancelButton key='cancel' onClick={handleCloseLeaveConfirm}>
            {tCommon('cancel')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton key='leave' onClick={handleConfirmLeave}>
            {t('messages.cancelConfirmOkText')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        {t('messages.cancelConfirmDescription')}
      </BasicModal>
    </div>
  );
}
