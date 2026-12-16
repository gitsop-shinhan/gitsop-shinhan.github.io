'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState } from 'react';
import { CheckCircleFilled,
  CloseCircleFilled } from '@ant-design/icons';
import dayjs,
  { type Dayjs } from 'dayjs';
import {
  Button,
  Divider,
  Form,
  Input,
  Spin,
  Typography,
  message,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { useTranslations } from 'next-intl';
import { BasicModal } from '@/components/layout';
import { useUnsavedChangesGuard } from '@/lib/hooks/use-unsaved-changes-guard';
import type {
  ProjectCreateAutofill,
  ProjectIdFeedback,
} from '@/lib/projects/project-create-request-state';
import {
  createEmptyProjectCreateAutofill,
  normalizeProjectCreateRequestIdInput as normalizeProjectIdInput,
  resolveProjectCreateRequestIdFeedback,
  resolveProjectIdVerificationState,
  shouldLockProjectCreateLinkedFields,
  tryLockProjectCreateSubmit,
} from '@/lib/projects/project-create-request-state';
import { PMS_NAME_MAX_LENGTH, isNameOverMaxLength } from '@/lib/projects/name-length';
import ProjectInfoSection from '@/components/projects/project-info-section';
import ProjectMembersPanel from '@/components/projects/project-members-panel';
import type { ProjectCreateRequestScreenActions } from './actions';
import type {
  ProjectCreateRequestFormValues,
  ProjectCreateRequestScreenData,
} from './types';
import styles from './project-create-request-screen.module.css';

const toPickerDateValue = (value?: string) => {
  if (!value) {
    return null;
  }

  const digitsOnly = value.replace(/\D/g, '');
  const normalized = digitsOnly.length >= 8
    ? `${digitsOnly.slice(0, 4)}-${digitsOnly.slice(4, 6)}-${digitsOnly.slice(6, 8)}`
    : value;
  const parsed = dayjs(normalized);
  return parsed.isValid() ? parsed : null;
};

type ProjectCreateRequestScreenProps = {
  data: ProjectCreateRequestScreenData;
  actions: ProjectCreateRequestScreenActions;
};

type FieldLabelProps = {
  label: string;
  required?: boolean;
};

type PendingProjectAutofill = ProjectCreateAutofill<Dayjs>;

function FieldLabel({ label, required = false }: FieldLabelProps) {
  return (
    <span className={styles.fieldLabel}>
      {required ? <span className={styles.requiredMark}>*</span> : null}
      {label}
    </span>
  );
}

const getAutoProjectIdPlaceholder = () => {
  const currentYear = new Date().getFullYear();
  return `G${currentYear}-`;
};

export default function ProjectCreateRequestScreen({
  data,
  actions,
}: ProjectCreateRequestScreenProps) {
  const [form] = Form.useForm<ProjectCreateRequestFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const t = useTranslations('repository.projectPage.create');
  const tCommon = useTranslations('common');

  const [checkedProjectId, setCheckedProjectId] = useState('');
  const [isProjectIdAvailable, setIsProjectIdAvailable] = useState(false);
  const [isCheckingProjectId, setIsCheckingProjectId] = useState(false);
  const [projectIdFeedback, setProjectIdFeedback] = useState<ProjectIdFeedback | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingProjectAutofill, setPendingProjectAutofill] = useState<PendingProjectAutofill | null>(null);
  const allowNavigationRef = useRef(false);
  const submitLockRef = useRef(false);
  const isDirtyRef = useRef(false);
  const initialValuesRef = useRef('');
  const itbpiSelectionRequestRef = useRef(0);
  const projectIdCheckRequestRef = useRef(0);
  const leaveConfirmActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const leaveConfirmCancelRef = useRef<(() => void) | null>(null);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);

  const requestTitle = Form.useWatch('requestTitle', form);
  const projectName = Form.useWatch('projectName', form);
  const projectId = Form.useWatch('projectId', form);
  const selectedItbpiProject = Form.useWatch('itbpiProject', form);
  const formInitialValues = useMemo(
    () => ({
      useMattermost: true,
      ...data.initialValues,
    }),
    [data.initialValues],
  );

  const itbpiProjectOptions = useMemo(() => {
    return data.itbpiProjectOptions.map((option) => ({
      label: option.label,
      value: option.value,
    }));
  }, [data.itbpiProjectOptions]);

  const projectMemberOptions = useMemo(() => {
    return data.projectMemberOptions.map((option) => ({
      label: option.label,
      value: option.value,
      userNm: option.userNm,
      deptNm: option.deptNm,
      avatarSrc: option.avatarSrc,
    }));
  }, [data.projectMemberOptions]);

  const itbpiProjectOptionByValue = useMemo(() => {
    return new Map(
      data.itbpiProjectOptions.map((option) => [option.value, option] as const),
    );
  }, [data.itbpiProjectOptions]);

  const kanbanTemplateOptions = useMemo(() => {
    return data.kanbanTemplateOptions.map((option) => ({
      label: option.label,
      value: option.value,
    }));
  }, [data.kanbanTemplateOptions]);
  const memberSelectEmpty = data.isProjectMemberSearching === true
    ? <Spin />
    : tCommon('noData');

  const normalizedProjectId = normalizeProjectIdInput(projectId ?? '');
  const isItbpiLinked = shouldLockProjectCreateLinkedFields(selectedItbpiProject);
  const projectIdPlaceholder = useMemo(() => getAutoProjectIdPlaceholder(), []);
  const hasRequiredFields = Boolean(
    requestTitle?.trim() && projectName?.trim() && normalizedProjectId,
  );

  const isProjectIdVerified = Boolean(
    isProjectIdAvailable && checkedProjectId === normalizedProjectId,
  );

  const isSubmitDisabled = !hasRequiredFields
    || !isProjectIdVerified
    || isSubmitting
    || data.isSubmitting === true;
  const resolvedProjectIdFeedback = useMemo(() => {
    return resolveProjectCreateRequestIdFeedback({
      projectId: normalizedProjectId,
      isVerified: isProjectIdVerified,
      isChecking: isCheckingProjectId,
      feedback: projectIdFeedback,
      messages: {
        generateProjectIdNeeded: t('messages.generateProjectIdNeeded'),
        checkProjectIdNeeded: t('messages.checkProjectIdNeeded'),
        checkProjectIdChecking: t('messages.checkProjectIdChecking'),
        checkProjectIdSuccess: t('messages.checkProjectIdSuccess'),
      },
    });
  }, [isCheckingProjectId, isProjectIdVerified, normalizedProjectId, projectIdFeedback, t]);
  const projectIdStatusIcon = resolvedProjectIdFeedback.tone
    ? (resolvedProjectIdFeedback.tone === 'success' ? <CheckCircleFilled /> : <CloseCircleFilled />)
    : undefined;

  const hasUnsavedChanges = useCallback(() => {
    return isDirtyRef.current || form.isFieldsTouched(true);
  }, [form]);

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

    void Promise.resolve(nextAction()).catch((error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [messageApi, t]);

  useUnsavedChangesGuard({
    hasUnsavedChanges,
    allowNavigationRef,
    openLeaveConfirm,
    popState: {
      mode: 'historyBack',
      stateKey: 'projectCreateUnsavedGuard',
      onConfirmLeave: () => {
        isDirtyRef.current = false;
      },
    },
  });

  useEffect(() => {
    const serializedInitialValues = JSON.stringify(formInitialValues);
    if (serializedInitialValues === initialValuesRef.current) {
      return;
    }

    form.setFieldsValue(formInitialValues);
    initialValuesRef.current = serializedInitialValues;
  }, [form, formInitialValues]);

  useEffect(() => {
    if (!pendingProjectAutofill) {
      return;
    }

    form.setFields([
      {
        name: 'projectName',
        value: pendingProjectAutofill.projectName,
      },
      {
        name: 'projectStartDate',
        value: pendingProjectAutofill.projectStartDate,
      },
      {
        name: 'projectEndDate',
        value: pendingProjectAutofill.projectEndDate,
      },
      {
        name: 'projectId',
        value: pendingProjectAutofill.projectId,
      },
    ]);

    setPendingProjectAutofill(null);
  }, [form, pendingProjectAutofill]);

  const handleCancel = () => {
    if (!hasUnsavedChanges()) {
      allowNavigationRef.current = true;
      isDirtyRef.current = false;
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

  const runProjectIdAvailabilityCheck = useCallback(async (projectIdValue: string) => {
    const nextProjectId = normalizeProjectIdInput(form.getFieldValue('projectId') ?? '');
    const resolvedProjectId = normalizeProjectIdInput(projectIdValue || nextProjectId);
    if (!resolvedProjectId) {
      projectIdCheckRequestRef.current += 1;
      setIsCheckingProjectId(false);
      setIsProjectIdAvailable(false);
      setCheckedProjectId('');
      setProjectIdFeedback({
        tone: 'warning',
        message: t('messages.generateProjectIdNeeded'),
      });
      return false;
    }

    const requestId = projectIdCheckRequestRef.current + 1;
    projectIdCheckRequestRef.current = requestId;
    setIsCheckingProjectId(true);
    setProjectIdFeedback(null);
    try {
      const result = await actions.onCheckProjectId(resolvedProjectId);
      if (projectIdCheckRequestRef.current !== requestId) {
        return false;
      }

      const nextVerificationState = resolveProjectIdVerificationState({
        projectId: resolvedProjectId,
        result,
        fallbackSuccessMessage: t('messages.checkProjectIdSuccess'),
        fallbackFailedMessage: t('messages.checkProjectIdFailed'),
      });
      form.setFieldValue('projectId', nextVerificationState.projectId);
      setCheckedProjectId(nextVerificationState.checkedProjectId);
      setIsProjectIdAvailable(nextVerificationState.isProjectIdAvailable);
      setProjectIdFeedback(nextVerificationState.feedback);
      return nextVerificationState.isProjectIdAvailable;
    } catch (error) {
      if (projectIdCheckRequestRef.current !== requestId) {
        return false;
      }

      const errorMessage = error instanceof Error ? error.message : t('messages.checkProjectIdFailed');
      setCheckedProjectId('');
      setIsProjectIdAvailable(false);
      setProjectIdFeedback({
        tone: 'warning',
        message: errorMessage,
      });
      return false;
    } finally {
      if (projectIdCheckRequestRef.current === requestId) {
        setIsCheckingProjectId(false);
      }
    }
  }, [actions, form, t]);

  const handleGenerateProjectId = async () => {
    try {
      const generatedProjectId = normalizeProjectIdInput(await actions.onGenerateProjectId());
      if (!generatedProjectId) {
        throw new Error(t('messages.generateProjectIdFailed'));
      }

      form.setFieldValue('projectId', generatedProjectId);
      setCheckedProjectId('');
      setIsProjectIdAvailable(false);
      setProjectIdFeedback(null);
      isDirtyRef.current = true;
    } catch (error) {
      projectIdCheckRequestRef.current += 1;
      setIsCheckingProjectId(false);
      const errorMessage = error instanceof Error ? error.message : t('messages.generateProjectIdFailed');
      setCheckedProjectId('');
      setIsProjectIdAvailable(false);
      setProjectIdFeedback({
        tone: 'warning',
        message: errorMessage,
      });
    }
  };

  const handleCheckProjectId = async () => {
    await runProjectIdAvailabilityCheck(normalizedProjectId);
  };

  const handleFinish = async (values: ProjectCreateRequestFormValues) => {
    if (!tryLockProjectCreateSubmit(submitLockRef)) {
      return;
    }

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
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleProjectMemberSearch = async (keyword: string) => {
    try {
      await actions.onSearchProjectMembers(keyword);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : clientFeedback('members');
      messageApi.error(errorMessage);
    }
  };

  const handleItbpiProjectChange = async (nextValue?: string) => {
    const requestId = itbpiSelectionRequestRef.current + 1;
    itbpiSelectionRequestRef.current = requestId;

    if (!nextValue) {
      projectIdCheckRequestRef.current += 1;
      setIsCheckingProjectId(false);
      setPendingProjectAutofill(createEmptyProjectCreateAutofill<Dayjs>());
      form.setFieldValue('projectMembers', []);
      setCheckedProjectId('');
      setIsProjectIdAvailable(false);
      setProjectIdFeedback(null);
      isDirtyRef.current = true;
      try {
        await actions.onSelectItbpiProject('');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : clientFeedback('itbpiMembers');
        messageApi.error(errorMessage);
      }
      return;
    }

    const selectedOption = itbpiProjectOptionByValue.get(nextValue);
    if (!selectedOption) {
      return;
    }

    const projectStartDate = toPickerDateValue(selectedOption.projectStartDate);
    const projectEndDate = toPickerDateValue(selectedOption.projectEndDate);
    const nextProjectId = normalizeProjectIdInput(selectedOption.projectCode ?? nextValue);

    setPendingProjectAutofill({
      projectName: selectedOption.projectName,
      projectStartDate,
      projectEndDate,
      projectId: nextProjectId,
    });
    form.setFieldValue('projectMembers', []);
    setCheckedProjectId('');
    setIsProjectIdAvailable(false);
    setProjectIdFeedback(null);
    isDirtyRef.current = true;

    void (async () => {
      try {
        const result = await actions.onSelectItbpiProject(nextValue);
        if (itbpiSelectionRequestRef.current !== requestId) {
          return;
        }

        form.setFieldValue('projectMembers', result.projectMemberValues);
      } catch (error) {
        if (itbpiSelectionRequestRef.current !== requestId) {
          return;
        }

        const errorMessage = error instanceof Error ? error.message : clientFeedback('itbpiMembers');
        messageApi.error(errorMessage);
      }
    })();
  };

  return (
    <div>
      {contextHolder}

      <div className={styles.scrollArea}>
        <div className={`${styles.content} content-1064-fixed`}>
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />

          <div className={styles.header}>
            <Typography.Title level={2} className={styles.pageTitle}>
              {t('title')}
            </Typography.Title>
            <Typography.Text type="secondary" className={styles.pageDescription}>
              {t('description')}
            </Typography.Text>
          </div>

          <Form<ProjectCreateRequestFormValues>
            className={styles.screenForm}
            form={form}
            layout="vertical"
            requiredMark={false}
            initialValues={formInitialValues}
            onValuesChange={() => {
              isDirtyRef.current = true;
            }}
            onFinish={handleFinish}
          >
            <div className={styles.formLayout}>
              <div className={styles.mainColumns}>
                <div className={styles.formColumn}>
                  <div className={styles.requestFields}>
                      <Form.Item
                        name="requestTitle"
                        label={<FieldLabel label={t('requestTitleLabel')} required />}
                        rules={[
                          {
                            required: true,
                            message: t('validation.requestTitleRequired'),
                          },
                        ]}
                      >
                        <Input
                          maxLength={100}
                          placeholder={t('requestTitlePlaceholder')}
                        />
                      </Form.Item>

                      <Form.Item
                        name="requestContent"
                        label={<FieldLabel label={t('requestContentLabel')} />}
                      >
                        <Input
                          maxLength={500}
                          placeholder={t('requestContentPlaceholder')}
                        />
                      </Form.Item>
                  </div>

                  <Divider className={styles.sectionDivider} />

                  <ProjectInfoSection
                    sectionTitle={t('projectInfoTitle')}
                    itbpiProjectLabel={t('itbpiProjectLabel')}
                    itbpiProjectCaption={t('itbpiProjectCaption')}
                    itbpiProjectPlaceholder={t('itbpiProjectPlaceholder')}
                    itbpiProjectOptions={itbpiProjectOptions}
                    isItbpiProjectDisabled={data.isItbpiProjectDisabled === true}
                    isItbpiProjectLoading={data.isItbpiProjectLoading === true}
                    onChangeItbpiProject={(nextValue) => {
                      void handleItbpiProjectChange(nextValue);
                    }}
                    projectNameLabel={t('projectNameLabel')}
                    projectNamePlaceholder={t('projectNamePlaceholder')}
                    projectNameDisabled={isItbpiLinked}
                    projectStartDateLabel={t('projectStartDateLabel')}
                    projectStartDatePlaceholder={t('projectStartDatePlaceholder')}
                    projectStartDateDisabled={isItbpiLinked}
                    projectEndDateLabel={t('projectEndDateLabel')}
                    projectEndDatePlaceholder={t('projectEndDatePlaceholder')}
                    projectEndDateDisabled={isItbpiLinked}
                    projectIdLabel={t('projectAutoIdLabel')}
                    projectIdPlaceholder={projectIdPlaceholder}
                    projectIdExtra={(
                      <Typography.Text
                        type={resolvedProjectIdFeedback.tone === 'warning' ? 'danger' : 'secondary'}
                        aria-live="polite"
                      >
                        {resolvedProjectIdFeedback.message}
                      </Typography.Text>
                    )}
                    projectIdSuffix={projectIdStatusIcon}
                    projectIdReadOnly
                    projectIdDisabled
                    projectIdInputValue={normalizedProjectId}
                    showGenerateProjectIdButton
                    generateProjectIdButtonLabel={t('generateProjectIdButton')}
                    onGenerateProjectId={() => {
                      void handleGenerateProjectId();
                    }}
                    isGenerateProjectIdDisabled={isCheckingProjectId || Boolean(selectedItbpiProject)}
                    showCheckProjectIdButton
                    checkProjectIdButtonLabel={t('checkProjectIdButton')}
                    onCheckProjectId={() => {
                      void handleCheckProjectId();
                    }}
                    isCheckingProjectId={isCheckingProjectId}
                    isCheckProjectIdDisabled={isCheckingProjectId}
                    projectDescriptionLabel={t('projectDescriptionLabel')}
                    projectDescriptionPlaceholder={t('projectDescriptionPlaceholder')}
                    kanbanTemplateLabel={t('kanbanTemplateLabel')}
                    kanbanTemplateCaption={t('kanbanTemplateCaption')}
                    kanbanTemplatePlaceholder={t('kanbanTemplatePlaceholder')}
                    kanbanTemplateOptions={kanbanTemplateOptions}
                    mattermostLabel={t('mattermostLabel')}
                    mattermostCaption={t('mattermostCaption')}
                    noDataLabel={tCommon('noData')}
                    projectNameRules={[
                      {
                        required: true,
                        message: t('validation.projectNameRequired'),
                      },
                      {
                        validator: async (_, value) => {
                          if (typeof value !== 'string' || value.length === 0) {
                            return;
                          }

                          if (isNameOverMaxLength(value, PMS_NAME_MAX_LENGTH)) {
                            throw new Error(t('validation.projectNameMaxLength'));
                          }
                        },
                      },
                    ]}
                    projectEndDateRules={[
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
                    projectIdRules={[
                      {
                        required: true,
                        message: t('validation.projectIdRequired'),
                      },
                      {
                        validator(_, value) {
                          const normalizedValue = normalizeProjectIdInput(value ?? '');
                          if (!normalizedValue) {
                            return Promise.resolve();
                          }

                          const selectedItbpi = form.getFieldValue('itbpiProject');
                          if (selectedItbpi) {
                            return Promise.resolve();
                          }

                          if (/^G\d{4}-\d{4}-\d{2}$/.test(normalizedValue)) {
                            return Promise.resolve();
                          }

                          return Promise.reject(new Error(t('validation.projectIdInvalid')));
                        },
                      },
                    ]}
                  />
              </div>

                <ProjectMembersPanel
                  title={t('projectMembersLabel')}
                  searchLabel={<FieldLabel label={t('projectMembersSearchLabel')} />}
                  placeholder={t('projectMembersSearchPlaceholder')}
                  options={projectMemberOptions}
                  loading={data.isProjectMemberSearching === true}
                  disabled={isItbpiLinked}
                  notFoundContent={memberSelectEmpty}
                  removeButtonLabel={tCommon('delete')}
                  onSearch={(keyword) => {
                    void handleProjectMemberSearch(keyword);
                  }}
                />
              </div>

              <div className={styles.footerActions}>
                <Button onClick={handleCancel}>
                  {tCommon('cancel')}
                </Button>
                <Button
                  htmlType="submit"
                  loading={isSubmitting || data.isSubmitting === true}
                  disabled={isSubmitDisabled}
                >
                  {tCommon('create')}
                </Button>
              </div>
            </div>
          </Form>
        </div>
      </div>

      <BasicModal
        open={isLeaveConfirmOpen}
        title={t('messages.cancelConfirmTitle')}
        onCancel={handleLeaveConfirmClose}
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
