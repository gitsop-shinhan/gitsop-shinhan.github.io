'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState } from 'react';
import type { CSSProperties } from 'react';
import dayjs from 'dayjs';
import {
  Button,
  DatePicker,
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
import { useTranslations } from 'next-intl';
import MarkdownEditor from '@/components/common/markdown-editor';
import { BasicModal } from '@/components/layout';
import { useUnsavedChangesGuard } from '@/lib/hooks/use-unsaved-changes-guard';
import { PMS_NAME_MAX_LENGTH, isNameOverMaxLength } from '@/lib/projects/name-length';
import type { ProjectMilestoneFormScreenActions } from './actions';
import type {
  ProjectMilestoneFormOption,
  ProjectMilestoneFormScreenData,
  ProjectMilestoneFormValues,
} from './types';
import styles from './project-milestone-form-screen.module.css';

type ProjectMilestoneFormScreenProps = {
  data: ProjectMilestoneFormScreenData;
  actions: ProjectMilestoneFormScreenActions;
};

const { Title, Text } = Typography;

const isFormValidationError = (error: unknown) => {
  return typeof error === 'object' && error !== null && 'errorFields' in error;
};

const toPickerValue = (value?: string | { valueOf: () => number }) => {
  if (!value) {
    return undefined;
  }

  const parsed = dayjs(typeof value === 'string' ? value : value.valueOf());
  return parsed.isValid() ? parsed : undefined;
};

const normalizeDateValue = (value?: { valueOf: () => number } | string) => {
  if (!value) {
    return '';
  }

  const parsed = dayjs(typeof value === 'string' ? value : value.valueOf());
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : '';
};

const normalizeTicketIds = (value?: string[]) => {
  return Array.from(new Set((value ?? []).map((item) => item.trim()).filter(Boolean)));
};

const serializeValues = (values: Partial<ProjectMilestoneFormValues>) => {
  return JSON.stringify({
    projectId: values.projectId ?? '',
    name: values.name ?? '',
    description: values.description ?? '',
    ticketIds: normalizeTicketIds(values.ticketIds),
    startDate: normalizeDateValue(values.startDate),
    endDate: normalizeDateValue(values.endDate),
  });
};

const toSelectOptions = (options: ProjectMilestoneFormOption[]) => {
  return options.map((option) => ({
    value: option.value,
    label: option.label,
    title: option.secondaryLabel,
  }));
};

export default function ProjectMilestoneFormScreen({
  data,
  actions,
}: ProjectMilestoneFormScreenProps) {
  const [form] = Form.useForm<ProjectMilestoneFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const { token } = theme.useToken();
  const t = useTranslations('repository.projectPage.milestoneForm');
  const tCommon = useTranslations('common');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const allowNavigationRef = useRef(false);
  const initialValuesRef = useRef('');
  const leaveConfirmActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const leaveConfirmCancelRef = useRef<(() => void) | null>(null);

  const watchedProjectId = Form.useWatch('projectId', form);
  const watchedName = Form.useWatch('name', form);
  const watchedTicketIds = Form.useWatch('ticketIds', form);
  const watchedStartDate = Form.useWatch('startDate', form);
  const watchedEndDate = Form.useWatch('endDate', form);
  const watchedDescription = Form.useWatch('description', form);

  const formInitialValues = useMemo(() => ({
    ...data.initialValues,
    startDate: toPickerValue(data.initialValues?.startDate),
    endDate: toPickerValue(data.initialValues?.endDate),
  }), [data.initialValues]);

  useEffect(() => {
    const serialized = serializeValues(formInitialValues);
    if (serialized === initialValuesRef.current) {
      return;
    }

    form.setFieldsValue(formInitialValues);
    initialValuesRef.current = serialized;
    setIsFormDirty(false);
  }, [form, formInitialValues]);

  const currentTicketOptions = useMemo(() => {
    if (!watchedProjectId) {
      return [];
    }

    return data.ticketOptions.filter((option) => option.value.startsWith(`${watchedProjectId}:`));
  }, [data.ticketOptions, watchedProjectId]);

  useEffect(() => {
    void actions.onProjectChange(watchedProjectId?.trim() || undefined);
  }, [actions, watchedProjectId]);

  useEffect(() => {
    const allowedTicketIds = new Set(currentTicketOptions.map((option) => option.value));
    const nextTicketIds = normalizeTicketIds(watchedTicketIds).filter((ticketId) => allowedTicketIds.has(ticketId));

    if (nextTicketIds.length !== normalizeTicketIds(watchedTicketIds).length) {
      form.setFieldValue('ticketIds', nextTicketIds);
    }
  }, [currentTicketOptions, form, watchedTicketIds]);

  const ticketOptions = useMemo(() => toSelectOptions(currentTicketOptions), [currentTicketOptions]);
  const projectOptions = useMemo(() => toSelectOptions(data.projectOptions), [data.projectOptions]);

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

  const screenStyle = useMemo(() => ({
    '--milestone-form-border': token.colorBorderSecondary,
    '--milestone-form-error': token.colorError,
    '--milestone-form-option-meta': token.colorTextTertiary,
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
      stateKey: 'milestoneFormGuard',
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
    && watchedName?.trim()
    && watchedStartDate
    && watchedEndDate,
  );

  const handleSubmit = useCallback(async () => {
    try {
      const values = await form.validateFields();
      setIsSubmitting(true);

      const result = await actions.onSubmit({
        ...values,
        ticketIds: normalizeTicketIds(values.ticketIds),
      });

      allowNavigationRef.current = true;
      setIsFormDirty(false);
      initialValuesRef.current = serializeValues(values);
      messageApi.success(data.successMessage);
      await actions.onSuccess(result.milestoneId);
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

  if (data.errorMessage) {
    return (
      <div className={styles.screen} style={screenStyle}>
        {contextHolder}
        <div className={`${styles.contentArea} content-1604-fixed`}>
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

      <div className={`${styles.contentArea} content-1604-fixed`}>
        <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />

        <header className={styles.header}>
          <Title level={2} className={styles.title}>{data.title}</Title>
          <Text type='secondary' className={styles.description}>
            {data.description}
          </Text>
        </header>

        <Form<ProjectMilestoneFormValues>
          form={form}
          layout='vertical'
          className={styles.form}
          onValuesChange={updateDirtyState}
        >
          <div className={styles.formSection}>
            <Form.Item
              name='projectId'
              label={t('fields.project')}
              required={data.showProjectRequiredMark ?? true}
              rules={[{ required: true, message: t('validation.projectRequired') }]}
            >
              <Select
                disabled={data.disableProjectSelection}
                options={projectOptions}
                placeholder={t('placeholders.project')}
                optionRender={renderSelectOption}
              />
            </Form.Item>

            <Form.Item
              name='name'
              label={t('fields.name')}
              rules={[
                { required: true, message: t('validation.nameRequired') },
                { whitespace: true, message: t('validation.nameRequired') },
                {
                  validator: async (_, value) => {
                    if (typeof value !== 'string' || value.length === 0) {
                      return;
                    }

                    if (isNameOverMaxLength(value, PMS_NAME_MAX_LENGTH)) {
                      throw new Error(t('validation.nameMaxLength'));
                    }
                  },
                },
              ]}
            >
              <Input
                placeholder={t('placeholders.name')}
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
          </div>

          <div className={styles.sectionDivider} />

          <div className={styles.formSection}>
            <Form.Item
              name='ticketIds'
              label={t('fields.tickets')}
            >
              <Select
                mode='multiple'
                maxTagCount='responsive'
                options={ticketOptions}
                placeholder={t('placeholders.tickets')}
                optionRender={renderSelectOption}
              />
            </Form.Item>

            <div className={styles.dateGrid}>
              <Form.Item
                name='startDate'
                label={t('fields.startDate')}
                rules={[{ required: true, message: t('validation.startDateRequired') }]}
              >
                <DatePicker
                  className={styles.datePicker}
                  format='YYYY-MM-DD'
                  placeholder={t('placeholders.startDate')}
                />
              </Form.Item>

              <Form.Item
                name='endDate'
                label={t('fields.endDate')}
                dependencies={['startDate']}
                rules={[
                  { required: true, message: t('validation.endDateRequired') },
                  ({ getFieldValue }) => ({
                    validator: async (_rule, value) => {
                      const startDate = getFieldValue('startDate');
                      if (!value || !startDate) {
                        return;
                      }

                      if (dayjs(value.valueOf()).isBefore(dayjs(startDate.valueOf()), 'day')) {
                        throw new Error(t('validation.endDateAfterStart'));
                      }
                    },
                  }),
                ]}
              >
                <DatePicker
                  className={styles.datePicker}
                  format='YYYY-MM-DD'
                  placeholder={t('placeholders.endDate')}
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
