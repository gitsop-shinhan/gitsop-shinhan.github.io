'use client';

import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  } from 'react';
import dayjs from 'dayjs';
import {
  Button,
  Card,
  DatePicker,
  Divider,
  Empty,
  Form,
  Input,
  Result,
  Space,
  Spin,
  Switch,
  Typography,
  message,
  Breadcrumb,
} from 'antd';
import { CalendarOutlined } from '@/components/common/icons';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { useTranslations } from 'next-intl';
import { BasicModal } from '@/components/layout';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import ProjectMembersPanel from '@/components/projects/project-members-panel';
import type { ProjectMemberOption } from '@/components/projects/project-create-request-screen/types';
import { useUnsavedChangesGuard } from '@/lib/hooks/use-unsaved-changes-guard';
import type { ProjectEditScreenActions } from './actions';
import type {
  ProjectEditScreenData,
  ProjectEditScreenFormValues,
} from './types';
import styles from './project-edit-screen.module.css';

type ProjectEditScreenProps = {
  data: ProjectEditScreenData;
  actions: ProjectEditScreenActions;
};

const { Title } = Typography;
const { Text } = Typography;

type FieldLabelProps = {
  label: string;
  required?: boolean;
};

const toPickerDateValue = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const normalized = /^\d{8}$/.test(value)
    ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
    : value;
  const parsed = dayjs(normalized);
  return parsed.isValid() ? parsed : undefined;
};

const normalizeDateFieldValue = (value?: { valueOf: () => number }) => {
  if (!value) {
    return '';
  }

  const date = new Date(value.valueOf());
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const serializeFormValues = (values: Partial<ProjectEditScreenFormValues>) => {
  return JSON.stringify({
    projectId: values.projectId ?? '',
    projectStartDate: normalizeDateFieldValue(values.projectStartDate),
    projectEndDate: normalizeDateFieldValue(values.projectEndDate),
    projectDescription: values.projectDescription ?? '',
    projectMembers: [...(values.projectMembers ?? [])].sort(),
    useMattermost: Boolean(values.useMattermost),
  });
};

function FieldLabel({ label, required = false }: FieldLabelProps) {
  return (
    <span className={styles.formLabel}>
      {required ? <Text type="danger">*</Text> : null}
      <Text strong>{label}</Text>
    </span>
  );
}

export default function ProjectEditScreen({
  data,
  actions,
}: ProjectEditScreenProps) {
  const [form] = Form.useForm<ProjectEditScreenFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const t = useTranslations('repository.projectPage.edit');
  const tCommon = useTranslations('common');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const allowNavigationRef = useRef(false);
  const isDirtyRef = useRef(false);
  const initialValuesRef = useRef('');
  const leaveConfirmActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const leaveConfirmCancelRef = useRef<(() => void) | null>(null);

  const projectStartDate = Form.useWatch('projectStartDate', form);
  const projectEndDate = Form.useWatch('projectEndDate', form);

  const formInitialValues = useMemo(
    () => ({
      useMattermost: true,
      projectMembers: data.selectedMembers.map((member) => member.value),
      ...data.initialValues,
      projectStartDate: typeof data.initialValues?.projectStartDate === 'string'
        ? toPickerDateValue(data.initialValues.projectStartDate)
        : data.initialValues?.projectStartDate,
      projectEndDate: typeof data.initialValues?.projectEndDate === 'string'
        ? toPickerDateValue(data.initialValues.projectEndDate)
        : data.initialValues?.projectEndDate,
    }),
    [data.initialValues, data.selectedMembers],
  );

  useEffect(() => {
    const serializedInitialValues = serializeFormValues(formInitialValues);
    if (serializedInitialValues === initialValuesRef.current) {
      return;
    }

    form.setFieldsValue(formInitialValues);
    initialValuesRef.current = serializedInitialValues;
    isDirtyRef.current = false;
    setIsFormDirty(false);
  }, [form, formInitialValues]);

  const hasUnsavedChanges = useCallback(() => {
    return isDirtyRef.current;
  }, []);

  const openLeaveConfirm = useCallback((onConfirm: () => void | Promise<void>, onCancel?: () => void) => {
    leaveConfirmActionRef.current = onConfirm;
    leaveConfirmCancelRef.current = onCancel ?? null;
    setIsLeaveConfirmOpen(true);
  }, []);

  const handleLeaveConfirmClose = useCallback(() => {
    leaveConfirmCancelRef.current?.();
    leaveConfirmCancelRef.current = null;
    leaveConfirmActionRef.current = null;
    setIsLeaveConfirmOpen(false);
  }, []);

  const handleLeaveConfirmOk = useCallback(() => {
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
      stateKey: 'projectEditUnsavedGuard',
      onLeave: actions.onCancel,
    },
  });

  const memberSearchEmpty: ReactNode = data.isProjectMemberSearching
    ? <div className={styles.memberSearchEmpty}><Spin size="small" /></div>
    : tCommon('noData');

  const projectMemberPanelOptions = useMemo<ProjectMemberOption[]>(() => {
    const optionMap = new Map<string, ProjectMemberOption>();

    for (const option of [...data.selectedMembers, ...data.memberSearchOptions]) {
      optionMap.set(option.value, {
        value: option.value,
        label: option.label,
        userNm: option.label,
        deptNm: option.secondaryLabel,
        avatarSrc: option.avatarSrc,
      });
    }

    return Array.from(optionMap.values());
  }, [data.memberSearchOptions, data.selectedMembers]);

  const isSubmitDisabled = !projectStartDate
    || !projectEndDate
    || !isFormDirty
    || isSubmitting
    || data.isSubmitting === true;
  const datePickerSuffixIcon = <CalendarOutlined color="var(--ant-color-text, #0d121a)" />;

  const handleCancel = () => {
    if (!hasUnsavedChanges()) {
      allowNavigationRef.current = true;
      void Promise.resolve(actions.onCancel()).catch((error: unknown) => {
        allowNavigationRef.current = false;
        const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
        messageApi.error(errorMessage);
      });
      return;
    }

    openLeaveConfirm(async () => {
      allowNavigationRef.current = true;
      isDirtyRef.current = false;
      await actions.onCancel();
    });
  };

  const handleFinish = async (values: ProjectEditScreenFormValues) => {
    setIsSubmitting(true);
    try {
      allowNavigationRef.current = true;
      isDirtyRef.current = false;
      await actions.onSubmit(values);
    } catch (error) {
      allowNavigationRef.current = false;
      const errorMessage = error instanceof Error ? error.message : t('messages.submitFailed');
      messageApi.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (data.errorMessage) {
    return (
      <div className={styles.screen}>
        <div className={`${styles.contentArea} content-1064-fixed`}>
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />
          <Card className={styles.errorCard}>
            <Result
              status="error"
              title={t('loadFailed')}
              subTitle={data.errorMessage}
            />
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.screen}>
      {contextHolder}

      <div className={`${styles.contentArea} content-1064-fixed`}>
        <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />

        <header className={styles.headerArea}>
          <Title level={2} className={styles.title}>{data.title}</Title>
          {data.metaItems.length > 0 ? (
            <Space wrap separator={<Text type="secondary">·</Text>}>
              {data.metaItems.map((item, index) => (
                <Text key={`${item}-${index}`} type="secondary">
                  {item}
                </Text>
              ))}
            </Space>
          ) : null}
        </header>

        <Form<ProjectEditScreenFormValues>
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={formInitialValues}
          className={styles.form}
          onValuesChange={(_, values) => {
            isDirtyRef.current = serializeFormValues(values) !== initialValuesRef.current;
            setIsFormDirty(isDirtyRef.current);
          }}
          onFinish={handleFinish}
        >
          <div className={styles.formColumns}>
            <div className={styles.leftColumn}>
              <Divider className={styles.leftColumnTopDivider} />

              <Form.Item
                name="projectId"
                label={<FieldLabel label={t('projectIdLabel')} />}
              >
                <Input disabled />
              </Form.Item>

              <div className={styles.dateRow}>
                <Form.Item
                  name="projectStartDate"
                  label={<FieldLabel label={t('projectStartDateLabel')} required />}
                  rules={[
                    {
                      required: true,
                      message: t('validation.projectStartDateRequired'),
                    },
                  ]}
                >
                  <DatePicker
                    allowClear
                    format="YYYY-MM-DD"
                    placeholder={t('projectStartDatePlaceholder')}
                    className={styles.datePicker}
                    suffixIcon={datePickerSuffixIcon}
                  />
                </Form.Item>

                <Form.Item
                  name="projectEndDate"
                  label={<FieldLabel label={t('projectEndDateLabel')} required />}
                  rules={[
                    {
                      required: true,
                      message: t('validation.projectEndDateRequired'),
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const startDate = getFieldValue('projectStartDate');
                        if (!startDate || !value || value.valueOf() >= startDate.valueOf()) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error(t('validation.endDateAfterStart')));
                      },
                    }),
                  ]}
                >
                  <DatePicker
                    allowClear
                    format="YYYY-MM-DD"
                    placeholder={t('projectEndDatePlaceholder')}
                    className={styles.datePicker}
                    suffixIcon={datePickerSuffixIcon}
                  />
                </Form.Item>
              </div>

              <Form.Item
                name="projectDescription"
                label={<FieldLabel label={t('projectDescriptionLabel')} />}
                extra={<Text className={styles.fieldCaption} type="secondary">{t('projectDescriptionCaption')}</Text>}
              >
                <Input.TextArea
                  rows={5}
                  maxLength={1000}
                  placeholder={t('projectDescriptionPlaceholder')}
                />
              </Form.Item>

              <Form.Item
                name="useMattermost"
                label={<FieldLabel label={t('mattermostLabel')} />}
                valuePropName="checked"
                extra={<Text className={styles.fieldCaption} type="secondary">{t('mattermostCaption')}</Text>}
              >
                <Switch />
              </Form.Item>

            </div>

            <div className={styles.rightColumn}>
              <ProjectMembersPanel
                title={t('projectMembersLabel')}
                searchLabel={<FieldLabel label={t('projectMembersSearchLabel')} />}
                placeholder={t('projectMembersSearchPlaceholder')}
                options={projectMemberPanelOptions}
                loading={data.isProjectMemberSearching === true}
                selectedMembersLoading={data.isSelectedMembersLoading === true}
                notFoundContent={memberSearchEmpty}
                emptyContent={<Empty image={(<RepositoryEmptyStateImage />)} description={t('projectMembersEmpty')} />}
                removeButtonLabel={t('removeMember')}
                onSearch={(keyword) => {
                  void actions.onSearchProjectMembers(keyword);
                }}
              />
            </div>
          </div>

          <Divider className={styles.sectionDivider} />

          <div className={styles.buttonRow}>
            <Button size="large" onClick={handleCancel}>
              {t('cancelButton')}
            </Button>
            <Button
              size="large"
              type="primary"
              htmlType="submit"
              disabled={isSubmitDisabled}
              loading={isSubmitting || data.isSubmitting === true}
            >
              {t('submitButton')}
            </Button>
          </div>
        </Form>
      </div>

      <BasicModal
        open={isLeaveConfirmOpen}
        title={t('messages.cancelConfirmTitle')}
        onCancel={handleLeaveConfirmClose}
        maskClosable={false}
        footer={(
          <>
            <BasicModal.CancelButton onClick={handleLeaveConfirmClose}>
              {tCommon('cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton onClick={handleLeaveConfirmOk}>
              {t('messages.cancelConfirmOkText')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        {t('messages.cancelConfirmDescription')}
      </BasicModal>
    </div>
  );
}
