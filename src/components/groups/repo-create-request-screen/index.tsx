'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { PlusOutlined } from '@/components/common/icons';
import {
  Alert,
  App,
  Button,
  Card,
  Divider,
  Flex,
  Form,
  Input,
  Select,
  Switch,
  Typography,
} from 'antd';
import { useTranslations } from 'next-intl';
import RepositoryInternalIntegrationPanel from '@/components/common/repository-internal-integration-panel';
import type { RepositoryInternalIntegrationPanelData } from '@/components/common/repository-internal-integration-panel/types';
import ShiIcon_Git from '@/components/common/shi-icon/git';
import { BasicModal } from '@/components/layout';
import {
  GITLAB_RUNNER_CICD_TOOL_CODE,
  hasTextValue,
  isContainerDeployEnv,
  JENKINS_CICD_TOOL_CODE,
  MAX_JENKINS_JOBS,
} from '@/lib/groups/repo-create-shared';
import {
  isRepoCreateMattermostIntegrationKey,
  resolveRepoCreateIntegrationPresentation,
} from '@/lib/groups/repo-create-integrations';
import {
  isRepositoryNameOverMaxLength,
  isValidRepositoryProjectName,
} from '@/lib/utils/text-normalization';
import type { RepoCreateRequestScreenActions } from './actions';
import {
  RepoCreateSubmitError,
  type RepoCreateSubmitErrorCode,
  RepoCreateRequestMattermostChannelValue,
  RepoCreateRequestFormValues,
  RepoCreateRequestScreenData,
} from './types';
import { isRepoCreateProjectSettingsReady } from './repo-create-request-screen.presentation';
import styles from './repo-create-request-screen.module.css';

const { Paragraph, Text, Title } = Typography;

type MattermostLookupStatus = 'idle' | 'missing_type' | 'missing_id' | 'failure' | 'success';

interface MattermostChannelRow {
  id: string;
  channelType?: RepoCreateRequestMattermostChannelValue['channelType'];
  channelId: string;
  lookupStatus: MattermostLookupStatus;
  isLookupPending: boolean;
}

interface RepoCreateProjectNameErrorSnapshot {
  projectName?: string;
}

function buildMattermostChannelRow(
  id: number,
  seed?: RepoCreateRequestMattermostChannelValue,
): MattermostChannelRow {
  return {
    id: `mattermost-channel-${id}`,
    channelType: seed?.channelType,
    channelId: seed?.channelId ?? '',
    lookupStatus: seed?.verified ? 'success' : 'idle',
    isLookupPending: false,
  };
}

function getMattermostCaption(
  status: MattermostLookupStatus,
  t: (key: string) => string,
) {
  switch (status) {
    case 'missing_id':
      return t('validation.mattermostChannelRequired');
    case 'failure':
      return t('message.mattermostLookupFailed');
    case 'success':
      return t('message.mattermostLookupSuccess');
    default:
      return t('field.mattermostChannelIdDescription');
  }
}

export default function RepoCreateRequestScreen({
  data,
  actions,
}: {
  data: RepoCreateRequestScreenData;
  actions: RepoCreateRequestScreenActions;
}) {
  const [form] = Form.useForm<RepoCreateRequestFormValues>();
  const { message } = App.useApp();
  const t = useTranslations('repoCreate');

  const [pipelineEnabled, setPipelineEnabled] = useState(true);
  const [pipelineMappingEnabled, setPipelineMappingEnabled] = useState(false);
  const [etcSettingsEnabled, setEtcSettingsEnabled] = useState(false);
  const [selectedEtcApis, setSelectedEtcApis] = useState<string[]>([]);
  const [jenkinsJobCount, setJenkinsJobCount] = useState(1);
  const initialValuesRef = useRef('');
  const initialPluginStateRef = useRef('');
  const mattermostRowIdRef = useRef(1);
  const [mattermostChannels, setMattermostChannels] = useState<MattermostChannelRow[]>([
    buildMattermostChannelRow(mattermostRowIdRef.current),
  ]);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [projectNameErrorSnapshot, setProjectNameErrorSnapshot] = useState<RepoCreateProjectNameErrorSnapshot | null>(null);

  const projectNameValue = Form.useWatch('projectName', form);
  const selectedEnvType = Form.useWatch('deployEnv', form);
  const selectedRegistry = Form.useWatch('repository', form);
  const selectedCicdTool = Form.useWatch('cicdTool', form);
  const isContainer = isContainerDeployEnv(selectedEnvType);
  const isJenkinsTool = selectedCicdTool === JENKINS_CICD_TOOL_CODE;
  const isGitLabTool = selectedCicdTool === GITLAB_RUNNER_CICD_TOOL_CODE;
  const cicdToolNameMap = useMemo(
    () => new Map(data.cicdToolOptions.map((option) => [option.value, option.label])),
    [data.cicdToolOptions],
  );
  const selectedCicdToolLabel = selectedCicdTool
    ? cicdToolNameMap.get(selectedCicdTool) ?? selectedCicdTool
    : '';
  const isOtherCicdTool = hasTextValue(selectedCicdTool) && !isJenkinsTool && !isGitLabTool;
  const customCicdHostLabel = t('host', { tool: selectedCicdToolLabel });
  const customCicdHostPlaceholder = t('hostPlaceholder', { tool: selectedCicdToolLabel });
  const composedRepositoryName = projectNameValue || '';
  const channelTypeOptions = useMemo(() => ([
    { value: 'user', label: t('field.channelTypePrivate') },
    { value: 'channel', label: t('field.channelTypeChannel') },
  ]), [t]);

  const mattermostSelected = useMemo(
    () => selectedEtcApis.some((value) => isRepoCreateMattermostIntegrationKey(value)),
    [selectedEtcApis],
  );

  useEffect(() => {
    if (!projectNameErrorSnapshot) {
      return;
    }

    if (projectNameErrorSnapshot.projectName === projectNameValue) {
      return;
    }

    form.setFields([{ name: 'projectName', errors: [] }]);
    setProjectNameErrorSnapshot(null);
  }, [
    form,
    projectNameErrorSnapshot,
    projectNameValue,
  ]);

  useEffect(() => {
    const nextInitialValues = {
      etcApis: [],
      jenkinsJobs: [''],
      ...data.initialValues,
    };
    const serialized = JSON.stringify(nextInitialValues);

    if (serialized === initialValuesRef.current) {
      return;
    }

    form.setFieldsValue(nextInitialValues);
    initialValuesRef.current = serialized;
  }, [data.initialValues, form]);

  useEffect(() => {
    if (!data.initialPluginState) {
      return;
    }

    const nextSelectedApis = data.initialPluginState.selectedEtcApis ?? [];
    const nextRows = (data.initialPluginState.mattermostChannels?.length
      ? data.initialPluginState.mattermostChannels
      : [undefined])
      .map((row, index) => buildMattermostChannelRow(index + 1, row));

    const serialized = JSON.stringify({
      etcSettingsEnabled: data.initialPluginState.etcSettingsEnabled ?? false,
      selectedEtcApis: nextSelectedApis,
      mattermostChannels: nextRows.map((row) => ({
        channelType: row.channelType,
        channelId: row.channelId,
        verified: row.lookupStatus === 'success',
      })),
    });

    if (serialized === initialPluginStateRef.current) {
      return;
    }

    initialPluginStateRef.current = serialized;
    setEtcSettingsEnabled(data.initialPluginState.etcSettingsEnabled ?? false);
    setSelectedEtcApis(nextSelectedApis);
    form.setFieldValue('etcApis', nextSelectedApis);
    mattermostRowIdRef.current = nextRows.length;
    setMattermostChannels(nextRows);
  }, [data.initialPluginState, form]);

  const handlePipelineChange = (checked: boolean) => {
    setPipelineEnabled(checked);

    if (!checked) {
      form.setFieldsValue({
        deployEnv: undefined,
        repository: undefined,
        targetDir: undefined,
        deployCluster: undefined,
      });
      void Promise.all([
        actions.onDeployEnvChange(undefined),
        actions.onRegistryChange(undefined),
      ]);
    }
  };

  const handlePipelineMappingToggle = (checked: boolean) => {
    setPipelineMappingEnabled(checked);

    if (!checked) {
      form.setFieldsValue({
        cicdTool: undefined,
        cicdId: undefined,
        jenkinsJobs: [''],
      });
      setJenkinsJobCount(1);
      void actions.onCicdToolChange(undefined);
    }
  };

  const handleEtcSettingsChange = (checked: boolean) => {
    setEtcSettingsEnabled(checked);

    if (!checked) {
      setSelectedEtcApis([]);
      form.setFieldValue('etcApis', []);
      mattermostRowIdRef.current = 1;
      setMattermostChannels([buildMattermostChannelRow(mattermostRowIdRef.current)]);
    }
  };

  const handleEtcApisChange = (values: string[]) => {
    setSelectedEtcApis(values);
    form.setFieldValue('etcApis', values);
  };

  const handleLanguageChange = (value?: string) => {
    form.setFieldsValue({
      languageVersion: undefined,
      framework: undefined,
      etc: undefined,
    });
    void Promise.all([
      actions.onLanguageChange(value),
      actions.onVersionChange(undefined),
      actions.onFrameworkChange(undefined),
    ]);
  };

  const handleVersionChange = (value?: string) => {
    form.setFieldsValue({
      framework: undefined,
      etc: undefined,
    });
    void Promise.all([
      actions.onVersionChange(value),
      actions.onFrameworkChange(undefined),
    ]);
  };

  const handleFrameworkChange = (value?: string) => {
    form.setFieldValue('etc', undefined);
    void actions.onFrameworkChange(value);
  };

  const handleDeployEnvChange = (value?: string) => {
    form.setFieldsValue({
      repository: undefined,
      targetDir: undefined,
      deployCluster: undefined,
    });
    void Promise.all([
      actions.onDeployEnvChange(value),
      actions.onRegistryChange(undefined),
    ]);
  };

  const handleRegistryChange = (value?: string) => {
    form.setFieldValue('deployCluster', undefined);
    void actions.onRegistryChange(value);
  };

  const handleCicdToolChange = (value?: string) => {
    form.setFieldsValue({
      cicdId: undefined,
      jenkinsJobs: [''],
    });
    setJenkinsJobCount(1);
    void actions.onCicdToolChange(value);
  };

  const handleAddJenkinsJob = () => {
    if (jenkinsJobCount >= MAX_JENKINS_JOBS) {
      return;
    }

    const currentJobs = (form.getFieldValue('jenkinsJobs') as string[] | undefined) ?? [];
    const nextJobs = [...currentJobs];

    while (nextJobs.length < jenkinsJobCount + 1) {
      nextJobs.push('');
    }

    form.setFieldValue('jenkinsJobs', nextJobs);
    setJenkinsJobCount(nextJobs.length);
  };

  const updateMattermostChannel = (
    targetId: string,
    updater: (row: MattermostChannelRow) => MattermostChannelRow,
  ) => {
    setMattermostChannels((current) => current.map((row) => (
      row.id === targetId ? updater(row) : row
    )));
  };

  const handleMattermostChannelTypeChange = (
    targetId: string,
    value?: RepoCreateRequestMattermostChannelValue['channelType'],
  ) => {
    updateMattermostChannel(targetId, (row) => ({
      ...row,
      channelType: value,
      lookupStatus: row.lookupStatus === 'success' ? row.lookupStatus : 'idle',
    }));
  };

  const handleMattermostChannelIdChange = (targetId: string, nextValue: string) => {
    updateMattermostChannel(targetId, (row) => ({
      ...row,
      channelId: nextValue,
      lookupStatus: row.lookupStatus === 'success' ? row.lookupStatus : 'idle',
    }));
  };

  const handleMattermostLookup = async (targetId: string) => {
    const targetRow = mattermostChannels.find((row) => row.id === targetId);

    if (!targetRow) {
      return;
    }

    if (targetRow.lookupStatus === 'success') {
      updateMattermostChannel(targetId, (row) => ({
        ...row,
        channelType: undefined,
        channelId: '',
        lookupStatus: 'idle',
        isLookupPending: false,
      }));
      return;
    }

    if (!hasTextValue(targetRow.channelType)) {
      updateMattermostChannel(targetId, (row) => ({
        ...row,
        lookupStatus: 'missing_type',
        isLookupPending: false,
      }));
      return;
    }

    if (!hasTextValue(targetRow.channelId)) {
      updateMattermostChannel(targetId, (row) => ({
        ...row,
        lookupStatus: 'missing_id',
        isLookupPending: false,
      }));
      return;
    }

    updateMattermostChannel(targetId, (row) => ({
      ...row,
      lookupStatus: 'idle',
      isLookupPending: true,
    }));

    try {
      const isAvailable = await Promise.resolve(actions.onMattermostLookup({
        channelId: targetRow.channelId.trim(),
        channelType: targetRow.channelType,
      }));

      updateMattermostChannel(targetId, (row) => ({
        ...row,
        lookupStatus: isAvailable ? 'success' : 'failure',
        isLookupPending: false,
      }));
    } catch {
      updateMattermostChannel(targetId, (row) => ({
        ...row,
        lookupStatus: 'failure',
        isLookupPending: false,
      }));
    }
  };

  const handleAddMattermostChannel = () => {
    mattermostRowIdRef.current += 1;
    setMattermostChannels((current) => [...current, buildMattermostChannelRow(mattermostRowIdRef.current)]);
  };

  const handleCancel = () => {
    setIsCancelConfirmOpen(true);
  };

  const handleSubmit = async (values: RepoCreateRequestFormValues) => {
    const hasInvalidMattermostRow = mattermostSelected && mattermostChannels.some((row) => (
      !hasTextValue(row.channelType)
      || !hasTextValue(row.channelId)
      || row.lookupStatus !== 'success'
    ));

    if (hasInvalidMattermostRow) {
      setMattermostChannels((current) => current.map((row) => {
        if (!hasTextValue(row.channelType)) {
          return { ...row, lookupStatus: 'missing_type', isLookupPending: false };
        }
        if (!hasTextValue(row.channelId)) {
          return { ...row, lookupStatus: 'missing_id', isLookupPending: false };
        }
        return row;
      }));
      message.error(t('validation.mattermostLookupRequired'));
      return;
    }

    try {
      await Promise.resolve(actions.onSubmit({
        ...values,
        etcApis: selectedEtcApis,
        mattermostChannels: mattermostSelected
          ? mattermostChannels.map((row) => ({
            channelType: row.channelType,
            channelId: row.channelId.trim(),
            verified: row.lookupStatus === 'success',
          }))
          : [],
      }));
      setProjectNameErrorSnapshot(null);
      message.success(t('message.submitSuccess'));
    } catch (error) {
      if (error instanceof RepoCreateSubmitError) {
        const isRepoNameError = ([
          'repository_name_duplicate',
          'repository_name_check_failed',
        ] as RepoCreateSubmitErrorCode[]).includes(error.code);

        if (isRepoNameError) {
          form.setFields([{ name: 'projectName', errors: [error.message] }]);
          setProjectNameErrorSnapshot({
            projectName: projectNameValue,
          });
        }
      }

      const errorMessage = error instanceof Error && error.message.trim().length > 0
        ? error.message
        : t('message.submitFailed');
      message.error(errorMessage);
    }
  };

  const internalIntegrationPanelData = useMemo<RepositoryInternalIntegrationPanelData>(() => {
    const mattermostApiKey = data.etcApiItems.find((item) => isRepoCreateMattermostIntegrationKey(item.value))?.value ?? 'mattermost';

    return {
      panelTitle: t('field.gitApisTitle'),
      panelDescription: t('field.gitApisDescription'),
      apiItems: data.etcApiItems.map((item) => {
        const presentation = resolveRepoCreateIntegrationPresentation(item.value);

        return {
          key: item.value,
          label: presentation.label,
          checked: selectedEtcApis.includes(item.value),
          tooltip: presentation.tooltipKey ? t(`tooltip.${presentation.tooltipKey}`) : undefined,
        };
      }),
      mattermost: {
        apiKey: mattermostApiKey,
        channelTypeLabel: t('field.channelType'),
        channelIdLabel: t('field.mattermostChannelId'),
        channelTypePlaceholder: t('field.channelTypePlaceholder'),
        channelIdPlaceholder: t('field.mattermostChannelIdPlaceholder'),
        channelTypeOptions: channelTypeOptions.map((option) => ({ ...option })),
        rows: mattermostChannels.map((row) => ({
          id: row.id,
          channelType: row.channelType,
          channelId: row.channelId,
          channelTypeInvalid: row.lookupStatus === 'missing_type',
          channelTypeHelperText: row.lookupStatus === 'missing_type'
            ? t('validation.mattermostChannelTypeRequired')
            : undefined,
          channelTypeHelperTone: row.lookupStatus === 'missing_type' ? 'danger' : undefined,
          channelIdInvalid: row.lookupStatus === 'missing_id' || row.lookupStatus === 'failure',
          helperText: getMattermostCaption(row.lookupStatus, t),
          helperTone: row.lookupStatus === 'missing_id' || row.lookupStatus === 'failure'
            ? 'danger'
            : 'secondary',
          lookupButtonLabel: row.lookupStatus === 'success' ? t('button.change') : t('button.lookup'),
          lookupLoading: row.isLookupPending,
          lookupDisabled: row.isLookupPending,
          fieldsDisabled: row.lookupStatus === 'success' || row.isLookupPending,
          statusIcon: row.lookupStatus === 'success'
            ? 'success'
            : row.lookupStatus === 'missing_id' || row.lookupStatus === 'failure'
              ? 'error'
              : 'none',
        })),
        addChannelButtonLabel: t('button.addChannel'),
      },
    };
  }, [channelTypeOptions, data.etcApiItems, mattermostChannels, selectedEtcApis, t]);

  return (
    <Form
      form={form}
      layout="vertical"
      className={styles.formRoot}
      initialValues={{
        etcApis: [],
        jenkinsJobs: [''],
      }}
      onFinish={handleSubmit}
    >
      <Flex vertical className={styles.formBody}>
        {data.errorMessage ? <Alert type="error" showIcon title={data.errorMessage} /> : null}

        <Flex vertical className={styles.inputBlock}>
          <Form.Item
            label={t('field.requestTitle')}
            name="requestTitle"
            rules={[{ required: true, message: t('field.requestTitlePlaceholder') }]}
          >
            <Input placeholder={t('field.requestTitlePlaceholder')} />
          </Form.Item>

          <Form.Item
            label={t('field.requestContent')}
            name="requestContent"
          >
            <Input.TextArea
              className={styles.resizableTextArea}
              placeholder={t('field.requestContentPlaceholder')}
              rows={4}
            />
          </Form.Item>
        </Flex>

        <Divider className={styles.divider} />

        <Flex vertical className={styles.sectionBlock}>
          <Title level={4} className={styles.sectionTitle}>
            {t('section.repoInfo')}
          </Title>

          <Form.Item noStyle shouldUpdate={(prev, current) => (
            prev.projectName !== current.projectName
          )}
          >
            {() => (
              <Card className={styles.previewCard}>
                <ShiIcon_Git variant="repository" size={40} />
                <Text
                  aria-label={t('field.repoNameCurrent')}
                  className={styles.previewValue}
                  ellipsis
                  strong={Boolean(composedRepositoryName)}
                  type={composedRepositoryName ? undefined : 'secondary'}
                >
                  {composedRepositoryName || t('field.repoNamePlaceholder')}
                </Text>
              </Card>
            )}
          </Form.Item>

          <Form.Item
            label={t('field.projectName')}
            name="projectName"
            rules={[
              {
                required: true,
                whitespace: true,
                message: t('field.projectNamePlaceholder'),
              },
              {
                validator: (_, value) => {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!isValidRepositoryProjectName(value)) {
                    if (isRepositoryNameOverMaxLength(value)) {
                      return Promise.reject(new Error(t('validation.repositoryNameMaxLength')));
                    }
                    return Promise.reject(new Error(t('validation.repositoryNameInvalidPattern')));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              placeholder={t('field.projectNamePlaceholder')}
            />
          </Form.Item>
        </Flex>

        <Divider className={styles.divider} />

        <Flex vertical className={styles.sectionBlock}>
          <div className={styles.sectionHeaderMain}>
            <Title level={4} className={styles.sectionTitle}>
              {t('section.projectSettings')}
            </Title>
          </div>

          <div className={styles.cardStack}>
            <Card className={styles.settingsCard}>
              <Flex vertical gap={16}>
                <Title level={5} className={styles.subsectionTitle}>
                  {t('section.languageSettings')}
                </Title>

                <div className={styles.grid4}>
                  <Form.Item
                    label={t('field.language')}
                    name="language"
                    rules={[{ required: true, message: t('field.languagePlaceholder') }]}
                  >
                    <Select
                      placeholder={t('field.languagePlaceholder')}
                      options={data.languageOptions}
                      onChange={handleLanguageChange}
                    />
                  </Form.Item>

                  <Form.Item
                    label={t('field.languageVersion')}
                    name="languageVersion"
                    rules={[{ required: true, message: t('field.languageVersionPlaceholder') }]}
                  >
                    {data.isVersionFreeInput ? (
                      <Input placeholder={t('field.languageVersionPlaceholder')} />
                    ) : (
                      <Select
                        placeholder={t('field.languageVersionPlaceholder')}
                        options={data.versionOptions}
                        onChange={handleVersionChange}
                        disabled={!form.getFieldValue('language')}
                      />
                    )}
                  </Form.Item>

                  <Form.Item
                    label={t('field.framework')}
                    name="framework"
                    rules={[{ required: true, message: t('field.frameworkPlaceholder') }]}
                  >
                    {data.isFrameworkFreeInput ? (
                      <Input placeholder={t('field.frameworkPlaceholder')} />
                    ) : (
                      <Select
                        placeholder={t('field.frameworkPlaceholder')}
                        options={data.frameworkOptions}
                        onChange={handleFrameworkChange}
                        disabled={!form.getFieldValue('language')}
                      />
                    )}
                  </Form.Item>

                  <Form.Item
                    label={t('field.etc')}
                    name="etc"
                    rules={[{ required: true, message: t('field.etcPlaceholder') }]}
                  >
                    {data.isBuildToolFreeInput ? (
                      <Input placeholder={t('field.etcPlaceholder')} />
                    ) : (
                      <Select
                        placeholder={t('field.etcPlaceholder')}
                        options={data.buildToolOptions}
                        disabled={!form.getFieldValue('language')}
                      />
                    )}
                  </Form.Item>
                </div>
              </Flex>
            </Card>

            <Card className={styles.settingsCard}>
              <Flex vertical gap={16}>
                <Title level={5} className={styles.subsectionTitle}>
                  {t('section.deploySettings')}
                </Title>

                <div className={styles.grid4}>
                  <Form.Item
                    label={t('field.pipelineApply')}
                    required
                    className={styles.toggleField}
                  >
                    <div className={styles.toggleValue}>
                      <Switch checked={pipelineEnabled} onChange={handlePipelineChange} />
                    </div>
                  </Form.Item>

                  <Form.Item
                    label={t('field.deployEnv')}
                    name="deployEnv"
                    rules={[{ required: pipelineEnabled, message: t('field.deployEnvPlaceholder') }]}
                  >
                    <Select
                      placeholder={t('field.deployEnvPlaceholder')}
                      options={data.deployEnvOptions}
                      onChange={handleDeployEnvChange}
                      disabled={!pipelineEnabled}
                    />
                  </Form.Item>

                  {pipelineEnabled && selectedEnvType ? (
                    isContainer ? (
                      <>
                        <Form.Item
                          label={t('field.repository')}
                          name="repository"
                          rules={[{ required: true, message: t('field.repositoryPlaceholder') }]}
                        >
                          <Select
                            placeholder={t('field.repositoryPlaceholder')}
                            options={data.registryOptions}
                            onChange={handleRegistryChange}
                          />
                        </Form.Item>

                        <Form.Item
                          label={t('field.deployCluster')}
                          name="deployCluster"
                          rules={[{ required: true, message: t('field.deployClusterPlaceholder') }]}
                        >
                          <Select
                            placeholder={t('field.deployClusterPlaceholder')}
                            options={data.clusterOptions}
                            disabled={!selectedRegistry}
                          />
                        </Form.Item>
                      </>
                    ) : (
                      <>
                        <Form.Item
                          label={t('field.targetDir')}
                          name="targetDir"
                          rules={[{ required: true, message: t('field.targetDirPlaceholder') }]}
                        >
                          <Input placeholder={t('field.targetDirPlaceholder')} />
                        </Form.Item>

                        <Form.Item
                          label={t('field.deployCluster')}
                          name="deployCluster"
                          rules={[{ required: true, message: t('field.deployClusterPlaceholder') }]}
                        >
                          <Input placeholder={t('field.deployClusterPlaceholder')} />
                        </Form.Item>
                      </>
                    )
                  ) : null}
                </div>
              </Flex>
            </Card>
          </div>
        </Flex>

        <Divider className={styles.divider} />

        <Flex vertical className={styles.sectionBlock}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeaderMain}>
              <Title level={4} className={styles.sectionTitle}>
                {t('section.pipelineMappingSettings')}
              </Title>
              <Switch checked={pipelineMappingEnabled} onChange={handlePipelineMappingToggle} />
            </div>
            <Paragraph className={styles.sectionDescription} type="secondary">
              {t('section.pipelineMappingDescription')}
            </Paragraph>
          </div>

          {pipelineMappingEnabled ? (
            <Card className={styles.settingsCard}>
              <div className={styles.mappingCard}>
                <Form.Item
                  label={t('field.cicdTool')}
                  name="cicdTool"
                  rules={[{ required: pipelineMappingEnabled, message: t('field.cicdToolPlaceholder') }]}
                  className={styles.mappingToolField}
                >
                  <Select
                    placeholder={t('field.cicdToolPlaceholder')}
                    options={data.cicdToolOptions}
                    loading={data.isCicdToolLoading}
                    onChange={handleCicdToolChange}
                  />
                </Form.Item>

                {isJenkinsTool ? (
                  <div className={styles.jenkinsRow}>
                    <Form.Item
                      label={t('field.jenkinsHost')}
                      name="cicdId"
                      rules={[{ required: true, message: t('field.jenkinsHostPlaceholder') }]}
                    >
                      <Select
                        placeholder={t('field.jenkinsHostPlaceholder')}
                        options={data.jenkinsHostOptions}
                        loading={data.isJenkinsHostLoading}
                      />
                    </Form.Item>

                    {Array.from({ length: jenkinsJobCount }, (_, index) => (
                      <Form.Item
                        key={`jenkins-job-${index + 1}`}
                        label={t('field.jenkinsJobLabel', { index: String(index + 1).padStart(2, '0') })}
                        name={['jenkinsJobs', index]}
                        rules={index === 0 ? [{ required: true, message: t('field.jenkinsJobPlaceholder') }] : undefined}
                      >
                        <Input placeholder={t('field.jenkinsJobPlaceholder')} />
                      </Form.Item>
                    ))}

                    {jenkinsJobCount < MAX_JENKINS_JOBS ? (
                      <div className={styles.jenkinsAction}>
                        <Button
                          icon={<PlusOutlined />}
                          onClick={handleAddJenkinsJob}
                        >
                          {t('button.addJenkinsJob')}
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {isGitLabTool ? (
                  <div className={styles.mappingGrid}>
                    <Form.Item
                      label={t('field.gitlabHost')}
                      name="cicdId"
                      rules={[{ required: true, message: t('field.gitlabHostPlaceholder') }]}
                    >
                      <Select
                        placeholder={t('field.gitlabHostPlaceholder')}
                        options={data.gitlabHostOptions}
                        loading={data.isGitlabHostLoading}
                      />
                    </Form.Item>
                  </div>
                ) : null}

                {isOtherCicdTool ? (
                  <div className={styles.mappingGrid}>
                    <Form.Item
                      label={customCicdHostLabel}
                      name="cicdId"
                      rules={[{ required: true, message: customCicdHostPlaceholder }]}
                    >
                      <Select
                        placeholder={customCicdHostPlaceholder}
                        options={data.jenkinsHostOptions}
                        loading={data.isJenkinsHostLoading}
                      />
                    </Form.Item>
                  </div>
                ) : null}
              </div>
            </Card>
          ) : null}
        </Flex>

        <Divider className={styles.divider} />

        <Flex vertical className={styles.sectionBlock}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeaderMain}>
              <Title level={4} className={styles.sectionTitle}>
                {t('section.etcSettings')}
              </Title>
              <Switch checked={etcSettingsEnabled} onChange={handleEtcSettingsChange} />
            </div>
            <Paragraph className={styles.sectionDescription} type="secondary">
              {t('section.etcSettingsDescription')}
            </Paragraph>
          </div>

          {etcSettingsEnabled ? (
            <>
              {data.isEtcApiLoading ? (
                <Paragraph className={styles.sectionDescription} type="secondary">
                  {t('message.loadingPluginApis')}
                </Paragraph>
              ) : null}

              {!data.isEtcApiLoading && data.etcApiItems.length > 0 ? (
                <RepositoryInternalIntegrationPanel
                  data={internalIntegrationPanelData}
                  actions={{
                    onApiToggle: (key, checked) => {
                      const nextValues = checked
                        ? Array.from(new Set([...selectedEtcApis, key]))
                        : selectedEtcApis.filter((value) => value !== key);
                      handleEtcApisChange(nextValues);
                    },
                    onMattermostChannelTypeChange: (rowId, value) => {
                      handleMattermostChannelTypeChange(
                        rowId,
                        value as RepoCreateRequestMattermostChannelValue['channelType'] | undefined,
                      );
                    },
                    onMattermostChannelIdChange: handleMattermostChannelIdChange,
                    onMattermostLookup: (rowId) => {
                      void handleMattermostLookup(rowId);
                    },
                    onAddMattermostChannel: handleAddMattermostChannel,
                  }}
                />
              ) : null}

              {!data.isEtcApiLoading && data.etcApiItems.length === 0 ? (
                <Paragraph className={styles.sectionDescription} type="secondary">
                  {t('message.emptyPluginApis')}
                </Paragraph>
              ) : null}
            </>
          ) : null}
        </Flex>

        <div className={styles.actionButtons}>
          <Button
            onClick={handleCancel}
            disabled={data.isSubmitting}
            className={styles.actionButton}
          >
            {t('button.cancel')}
          </Button>

          <Form.Item shouldUpdate noStyle>
            {() => {
              const values = form.getFieldsValue(true) as RepoCreateRequestFormValues;
              const jenkinsJobs = values.jenkinsJobs ?? [];

              const basicSettingsReady = isRepoCreateProjectSettingsReady({
                values,
                pipelineEnabled,
              });

              const pipelineMappingReady = !pipelineMappingEnabled || (
                hasTextValue(values.cicdTool)
                && (
                  isJenkinsTool
                    ? hasTextValue(values.cicdId) && hasTextValue(jenkinsJobs[0])
                    : hasTextValue(values.cicdId)
                )
              );

              const mattermostRowsReady = !mattermostSelected || (
                mattermostChannels.length > 0
                && mattermostChannels.every((row) => (
                  hasTextValue(row.channelType)
                  && hasTextValue(row.channelId)
                  && row.lookupStatus === 'success'
                ))
              );

              const submitDisabled = data.isSubmitting
                || !hasTextValue(values.requestTitle)
                || !hasTextValue(values.projectName)
                || !basicSettingsReady
                || !pipelineMappingReady
                || !mattermostRowsReady
                || form.getFieldsError().some(({ errors }) => errors.length > 0);

              return (
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={data.isSubmitting}
                  disabled={submitDisabled}
                  className={styles.actionButton}
                >
                  {t('button.submit')}
                </Button>
              );
            }}
          </Form.Item>
        </div>
      </Flex>
      <BasicModal
        open={isCancelConfirmOpen}
        title={t('modal.cancelTitle')}
        onCancel={() => setIsCancelConfirmOpen(false)}
        footer={(
          <>
            <BasicModal.CancelButton onClick={() => setIsCancelConfirmOpen(false)}>
              {t('modal.cancelClose')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton
              onClick={() => {
                setIsCancelConfirmOpen(false);
                void Promise.resolve(actions.onCancel());
              }}
            >
              {t('modal.cancelOk')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        {t('modal.cancelContent')}
      </BasicModal>
    </Form>
  );
}
