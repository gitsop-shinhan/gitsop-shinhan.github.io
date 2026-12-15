'use client';

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Button,
  Form,
  Switch,
  Typography,
  message,
  theme,
} from 'antd';
import { useTranslations } from 'next-intl';
import ShiIcon_Git from '@/components/common/shi-icon/git';
import RepositoryInternalIntegrationPanel from '@/components/common/repository-internal-integration-panel';
import type { RepositoryInternalIntegrationPanelData } from '@/components/common/repository-internal-integration-panel/types';
import { BasicModal } from '@/components/layout';
import { useUnsavedChangesGuard } from '@/lib/hooks/use-unsaved-changes-guard';
import type { RepoSettingsEditScreenActions } from './actions';
import type {
  RepoSettingsEditScreenChannelType,
  RepoSettingsEditScreenData,
  RepoSettingsEditScreenFormValues,
  RepoSettingsEditScreenIntegrationApiKey,
  RepoSettingsEditScreenMattermostChannel,
  RepoSettingsEditScreenSubmitValues,
} from './types';
import styles from './repo-settings-edit-screen.module.css';

export interface RepoSettingsEditScreenProps {
  data: RepoSettingsEditScreenData;
  actions: RepoSettingsEditScreenActions;
}

const { Paragraph, Text } = Typography;

type MattermostLookupStatus =
  | 'idle'
  | 'missingType'
  | 'missingId'
  | 'lookupFailed'
  | 'verified';

type MattermostChannelRow = RepoSettingsEditScreenMattermostChannel & {
  lookupStatus: MattermostLookupStatus;
};

const DEFAULT_FORM_VALUES: RepoSettingsEditScreenFormValues = {
  integrationEnabled: false,
  selectedApis: [],
};

const buildMattermostChannelRow = (
  index: number,
  seed?: RepoSettingsEditScreenMattermostChannel,
): MattermostChannelRow => ({
  key: seed?.key || `mattermost-channel-${index}`,
  channelType: seed?.channelType,
  channelId: seed?.channelId ?? '',
  verified: Boolean(seed?.verified),
  lookupStatus: seed?.verified ? 'verified' : 'idle',
});

const normalizeMattermostChannels = (rows: MattermostChannelRow[]) => {
  return rows
    .filter((row) => row.channelType || row.channelId.trim().length > 0)
    .map<RepoSettingsEditScreenMattermostChannel>((row) => ({
      key: row.key,
      channelType: row.channelType,
      channelId: row.channelId.trim(),
      verified: row.lookupStatus === 'verified',
    }));
};

const serializeSnapshot = (
  values: Partial<RepoSettingsEditScreenFormValues>,
  rows: MattermostChannelRow[],
) => {
  return JSON.stringify({
    integrationEnabled: Boolean(values.integrationEnabled),
    selectedApis: [...(values.selectedApis ?? [])].sort(),
    mattermostChannels: normalizeMattermostChannels(rows),
  });
};

export default function RepoSettingsEditScreen({
  data,
  actions,
}: RepoSettingsEditScreenProps) {
  const [form] = Form.useForm<RepoSettingsEditScreenFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const { token } = theme.useToken();
  const t = useTranslations('repository.settingsEditPage');
  const tRepoCreate = useTranslations('repoCreate');

  const [mattermostChannels, setMattermostChannels] = useState<MattermostChannelRow[]>([
    buildMattermostChannelRow(1),
  ]);
  const [integrationEnabled, setIntegrationEnabled] = useState(false);
  const [selectedApis, setSelectedApis] = useState<RepoSettingsEditScreenIntegrationApiKey[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lookupLoadingRowKeys, setLookupLoadingRowKeys] = useState<string[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [isSaveConfirmOpen, setIsSaveConfirmOpen] = useState(false);
  const [showSavedAlert, setShowSavedAlert] = useState(false);
  const allowNavigationRef = useRef(false);
  const isDirtyRef = useRef(false);
  const rowIdRef = useRef(1);
  const initialSnapshotRef = useRef('');
  const hydratedSignatureRef = useRef('');
  const leaveConfirmActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const leaveConfirmCancelRef = useRef<(() => void) | null>(null);

  const syncDirtyState = useCallback((
    values: Partial<RepoSettingsEditScreenFormValues>,
    rows: MattermostChannelRow[],
  ) => {
    const nextDirty = serializeSnapshot(values, rows) !== initialSnapshotRef.current;
    isDirtyRef.current = nextDirty;
    setIsDirty(nextDirty);

    if (nextDirty) {
      setShowSavedAlert(false);
    }
  }, []);

  useEffect(() => {
    const nextFormValues = {
      ...DEFAULT_FORM_VALUES,
      ...data.initialValues,
    };
    const signature = JSON.stringify({
      repositoryName: data.repositoryName,
      repositoryPath: data.repositoryPath,
      currentBranch: data.currentBranch,
      initialValues: nextFormValues,
    });

    if (signature === hydratedSignatureRef.current) {
      return;
    }

    hydratedSignatureRef.current = signature;

    const seededRows = (data.initialValues.mattermostChannels?.length ?? 0) > 0
      ? data.initialValues.mattermostChannels.map((row, index) => buildMattermostChannelRow(index + 1, row))
      : [buildMattermostChannelRow(1)];

    rowIdRef.current = seededRows.length;
    setMattermostChannels(seededRows);
    setLookupLoadingRowKeys([]);
    setIntegrationEnabled(Boolean(nextFormValues.integrationEnabled));
    setSelectedApis(nextFormValues.selectedApis ?? []);
    form.resetFields();
    form.setFieldsValue(nextFormValues);
    initialSnapshotRef.current = serializeSnapshot(nextFormValues, seededRows);
    isDirtyRef.current = false;
    setIsDirty(false);
    setShowSavedAlert(false);
  }, [data, form]);

  const openLeaveConfirm = useCallback((onConfirm: () => void | Promise<void>, onCancel?: () => void) => {
    leaveConfirmActionRef.current = onConfirm;
    leaveConfirmCancelRef.current = onCancel ?? null;
    setIsLeaveConfirmOpen(true);
  }, []);

  const closeLeaveConfirm = useCallback(() => {
    leaveConfirmCancelRef.current?.();
    leaveConfirmActionRef.current = null;
    leaveConfirmCancelRef.current = null;
    setIsLeaveConfirmOpen(false);
  }, []);

  const confirmLeave = useCallback(() => {
    const nextAction = leaveConfirmActionRef.current;
    leaveConfirmActionRef.current = null;
    leaveConfirmCancelRef.current = null;
    setIsLeaveConfirmOpen(false);

    if (!nextAction) {
      return;
    }

    void Promise.resolve(nextAction()).catch((error: unknown) => {
      allowNavigationRef.current = false;
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [messageApi, t]);

  useUnsavedChangesGuard({
    hasUnsavedChanges: () => isDirtyRef.current,
    allowNavigationRef,
    openLeaveConfirm,
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    },
    popState: {
      mode: 'historyBack',
      stateKey: 'repoSettingsEditUnsavedGuard',
      onConfirmLeave: () => {
        isDirtyRef.current = false;
        setIsDirty(false);
      },
    },
  });

  const replaceMattermostChannels = useCallback((
    updater: (current: MattermostChannelRow[]) => MattermostChannelRow[],
  ) => {
    setMattermostChannels((current) => {
    const next = updater(current);
      syncDirtyState({
        ...form.getFieldsValue(true),
        integrationEnabled,
        selectedApis,
      }, next);
      return next;
    });
  }, [form, integrationEnabled, selectedApis, syncDirtyState]);

  const handleIntegrationToggle = useCallback((checked: boolean) => {
    const nextValues = {
      ...form.getFieldsValue(true),
      integrationEnabled: checked,
      selectedApis,
    };
    setIntegrationEnabled(checked);
    form.setFieldValue('integrationEnabled', checked);
    syncDirtyState(nextValues, mattermostChannels);
  }, [form, mattermostChannels, selectedApis, syncDirtyState]);

  const handleApiToggle = useCallback((
    key: RepoSettingsEditScreenIntegrationApiKey,
    checked: boolean,
  ) => {
    const current = form.getFieldValue('selectedApis') ?? [];
    const nextSelectedApis = checked
      ? Array.from(new Set([...current, key]))
      : current.filter((item: RepoSettingsEditScreenIntegrationApiKey) => item !== key);

    setSelectedApis(nextSelectedApis);
    form.setFieldValue('selectedApis', nextSelectedApis);

    if (key === 'mattermost' && checked && mattermostChannels.length === 0) {
      const seededRows = [buildMattermostChannelRow(1)];
      rowIdRef.current = 1;
      setMattermostChannels(seededRows);
      syncDirtyState({
        ...form.getFieldsValue(true),
        integrationEnabled,
        selectedApis: nextSelectedApis,
      }, seededRows);
      return;
    }

    syncDirtyState({
      ...form.getFieldsValue(true),
      integrationEnabled,
      selectedApis: nextSelectedApis,
    }, mattermostChannels);
  }, [form, integrationEnabled, mattermostChannels, syncDirtyState]);

  const handleChannelTypeChange = useCallback((
    rowKey: string,
    nextType?: RepoSettingsEditScreenChannelType,
  ) => {
    replaceMattermostChannels((current) => current.map((row) => {
      if (row.key !== rowKey) {
        return row;
      }

      return {
        ...row,
        channelType: nextType,
        verified: false,
        lookupStatus: row.lookupStatus === 'missingId' ? 'missingId' : 'idle',
      };
    }));
  }, [replaceMattermostChannels]);

  const handleChannelIdChange = useCallback((rowKey: string, channelId: string) => {
    replaceMattermostChannels((current) => current.map((row) => {
      if (row.key !== rowKey) {
        return row;
      }

      return {
        ...row,
        channelId,
        verified: false,
        lookupStatus: row.lookupStatus === 'missingType' ? 'missingType' : 'idle',
      };
    }));
  }, [replaceMattermostChannels]);

  const handleChannelLookup = useCallback((rowKey: string) => {
    const targetRow = mattermostChannels.find((row) => row.key === rowKey);
    if (!targetRow) {
      return;
    }

    if (targetRow.lookupStatus === 'verified') {
      replaceMattermostChannels((current) => current.map((row) => {
        if (row.key !== rowKey) {
          return row;
        }

        return {
          ...row,
          verified: false,
          lookupStatus: 'idle',
        };
      }));
      return;
    }

    if (!targetRow.channelType) {
      replaceMattermostChannels((current) => current.map((row) => {
        if (row.key !== rowKey) {
          return row;
        }

        return {
          ...row,
          verified: false,
          lookupStatus: 'missingType',
        };
      }));
      return;
    }

    if (!targetRow.channelId.trim()) {
      replaceMattermostChannels((current) => current.map((row) => {
        if (row.key !== rowKey) {
          return row;
        }

        return {
          ...row,
          verified: false,
          lookupStatus: 'missingId',
        };
      }));
      return;
    }

    setLookupLoadingRowKeys((current) => (
      current.includes(rowKey) ? current : [...current, rowKey]
    ));

    void Promise.resolve(actions.onMattermostLookup({
      channelId: targetRow.channelId.trim(),
      channelType: targetRow.channelType,
    }))
      .then((ok) => {
        replaceMattermostChannels((current) => current.map((row) => {
          if (row.key !== rowKey) {
            return row;
          }

          return {
            ...row,
            verified: ok,
            lookupStatus: ok ? 'verified' : 'lookupFailed',
          };
        }));
      })
      .catch((error: unknown) => {
        const errorMessage = error instanceof Error ? error.message : t('helperTexts.lookupFailed');
        messageApi.error(errorMessage);
        replaceMattermostChannels((current) => current.map((row) => {
          if (row.key !== rowKey) {
            return row;
          }

          return {
            ...row,
            verified: false,
            lookupStatus: 'lookupFailed',
          };
        }));
      })
      .finally(() => {
        setLookupLoadingRowKeys((current) => current.filter((key) => key !== rowKey));
      });
  }, [actions, mattermostChannels, messageApi, replaceMattermostChannels, t]);

  const handleAddMattermostChannel = useCallback(() => {
    rowIdRef.current += 1;
    replaceMattermostChannels((current) => [
      ...current,
      buildMattermostChannelRow(rowIdRef.current),
    ]);
  }, [replaceMattermostChannels]);

  const runCancelAction = useCallback(async () => {
    allowNavigationRef.current = true;
    isDirtyRef.current = false;
    setIsDirty(false);
    await actions.onCancel();
  }, [actions]);

  const handleCancel = useCallback(() => {
    if (isDirtyRef.current) {
      openLeaveConfirm(() => runCancelAction());
      return;
    }

    void Promise.resolve(runCancelAction()).catch((error: unknown) => {
      allowNavigationRef.current = false;
      const errorMessage = error instanceof Error ? error.message : t('messages.cancelFailed');
      messageApi.error(errorMessage);
    });
  }, [messageApi, openLeaveConfirm, runCancelAction, t]);

  const handleOpenSaveConfirm = useCallback(() => {
    if (!isDirtyRef.current || isSubmitting) {
      return;
    }

    setIsSaveConfirmOpen(true);
  }, [isSubmitting]);

  const handleConfirmSave = useCallback(async () => {
    const nextSubmitValues: RepoSettingsEditScreenSubmitValues = {
      integrationEnabled,
      selectedApis,
      mattermostChannels: normalizeMattermostChannels(mattermostChannels),
    };

    setIsSubmitting(true);
    setIsSaveConfirmOpen(false);

    try {
      await actions.onSubmit(nextSubmitValues);
      initialSnapshotRef.current = serializeSnapshot(nextSubmitValues, mattermostChannels);
      isDirtyRef.current = false;
      setIsDirty(false);
      setShowSavedAlert(true);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('messages.submitFailed');
      messageApi.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, [actions, integrationEnabled, mattermostChannels, messageApi, selectedApis, t]);

  const getMattermostHelperText = useCallback((row: MattermostChannelRow) => {
    switch (row.lookupStatus) {
      case 'missingType':
        return t('helperTexts.channelTypeRequired');
      case 'missingId':
        return t('helperTexts.channelIdRequired');
      case 'lookupFailed':
        return t('helperTexts.lookupFailed');
      case 'verified':
        return t('helperTexts.lookupSuccess');
      default:
        return t('helperTexts.lookupHint');
    }
  }, [t]);

  const repositoryName = data.repositoryName.trim() || t('emptyRepositoryName');
  const channelTypeOptions = useMemo(() => ([
    { label: t('options.private'), value: 'user' },
    { label: t('options.team'), value: 'channel' },
  ] as const), [t]);
  const internalIntegrationPanelData = useMemo<RepositoryInternalIntegrationPanelData>(() => ({
    panelTitle: t('fields.gitApisTitle'),
    panelDescription: t('fields.gitApisDescription'),
    disabled: !integrationEnabled,
    apiItems: (['techAi', 'jikirino', 'mattermost', 'bxm'] as const).map((key) => ({
      key,
      label: t(`integrations.${key}`),
      checked: selectedApis.includes(key),
      tooltip: tRepoCreate(`tooltip.${key}`),
    })),
    mattermost: {
      apiKey: 'mattermost',
      channelTypeLabel: t('fields.channelType'),
      channelIdLabel: t('fields.mattermostChannelId'),
      channelTypePlaceholder: t('placeholders.channelType'),
      channelIdPlaceholder: t('placeholders.mattermostChannelId'),
      channelTypeOptions: [...channelTypeOptions],
      rows: mattermostChannels.map((row) => ({
        id: row.key,
        channelType: row.channelType,
        channelId: row.channelId,
        channelTypeInvalid: row.lookupStatus === 'missingType',
        channelTypeHelperText: row.lookupStatus === 'missingType'
          ? t('helperTexts.channelTypeRequired')
          : undefined,
        channelTypeHelperTone: row.lookupStatus === 'missingType' ? 'danger' : undefined,
        channelIdInvalid: row.lookupStatus === 'missingId',
        helperText: row.lookupStatus === 'missingType' ? undefined : getMattermostHelperText(row),
        helperTone: row.lookupStatus === 'missingId'
          || row.lookupStatus === 'lookupFailed'
          ? 'danger'
          : 'secondary',
        lookupButtonLabel: row.lookupStatus === 'verified'
          ? t('actions.change')
          : t('actions.lookup'),
        lookupLoading: lookupLoadingRowKeys.includes(row.key),
        lookupDisabled: !integrationEnabled,
        fieldsDisabled: !integrationEnabled || row.lookupStatus === 'verified',
        statusIcon: row.lookupStatus === 'verified'
          ? 'success'
          : row.lookupStatus === 'missingId' || row.lookupStatus === 'lookupFailed'
            ? 'error'
            : 'none',
      })),
      addChannelButtonLabel: t('actions.addChannel'),
      addChannelButtonDisabled: !integrationEnabled,
    },
  }), [
    channelTypeOptions,
    getMattermostHelperText,
    integrationEnabled,
    lookupLoadingRowKeys,
    mattermostChannels,
    selectedApis,
    t,
    tRepoCreate,
  ]);

  const screenStyle: CSSProperties = {
    ['--repo-settings-edit-page-bg' as string]: token.colorBgBase,
    ['--repo-settings-edit-panel-bg' as string]: token.colorBgContainer,
    ['--repo-settings-edit-panel-bg-subtle' as string]: token.colorFillAlter,
    ['--repo-settings-edit-panel-border' as string]: token.colorBorderSecondary,
    ['--repo-settings-edit-text-secondary' as string]: token.colorTextSecondary,
    ['--repo-settings-edit-gap-xs' as string]: `${token.marginXS}px`,
    ['--repo-settings-edit-gap-sm' as string]: `${token.marginSM}px`,
    ['--repo-settings-edit-gap-md' as string]: `${token.margin}px`,
    ['--repo-settings-edit-gap-lg' as string]: `${token.marginLG}px`,
    ['--repo-settings-edit-gap-xl' as string]: `${token.marginXL}px`,
    ['--repo-settings-edit-padding-md' as string]: `${token.padding}px`,
    ['--repo-settings-edit-padding-lg' as string]: `${token.paddingLG}px`,
    ['--repo-settings-edit-padding-xl' as string]: `${token.paddingXL}px`,
    ['--repo-settings-edit-radius-lg' as string]: `${token.borderRadiusLG}px`,
    ['--repo-settings-edit-title-size' as string]: `${token.fontSizeHeading4}px`,
    ['--repo-settings-edit-title-line' as string]: `${token.lineHeightHeading4}`,
    ['--repo-settings-edit-section-size' as string]: `${token.fontSizeHeading5}px`,
    ['--repo-settings-edit-section-line' as string]: `${token.lineHeightHeading5}`,
    ['--repo-settings-edit-strong' as string]: `${token.fontWeightStrong}`,
    ['--repo-settings-edit-disabled-opacity' as string]: `${token.opacityLoading}`,
    ['--repo-settings-edit-control-height' as string]: `${token.controlHeight}px`,
    ['--repo-settings-edit-action-width' as string]: '120px',
    ['--repo-settings-edit-indent' as string]: `${token.paddingLG}px`,
    ['--repo-settings-edit-icon-size' as string]: `${token.fontSizeSM}px`,
  };

  return (
    <div className={styles.screen} style={screenStyle}>
      {contextHolder}

      <div className={styles.shell}>
        <div className={styles.pageHeader}>
          <h2 className={styles.pageTitle}>{t('title')}</h2>
        </div>

        {data.errorMessage ? (
          <Alert
            type='error'
            showIcon
            title={data.errorMessage}
            style={{ marginBottom: token.marginLG }}
          />
        ) : null}

        <Form<RepoSettingsEditScreenFormValues>
          form={form}
          layout='vertical'
          requiredMark={false}
          initialValues={DEFAULT_FORM_VALUES}
          onValuesChange={(_, allValues) => {
            syncDirtyState({
              ...allValues,
              integrationEnabled,
              selectedApis,
            }, mattermostChannels);
          }}
        >
          <div className={styles.contentStack}>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>{t('sections.repositoryInfo')}</h3>

              <div className={styles.infoStack}>
                <div className={styles.infoCard}>
                  <ShiIcon_Git variant='repository' size={token.controlHeightLG} />
                  <div className={styles.infoCopy}>
                    <Text className={styles.infoName}>{repositoryName}</Text>
                  </div>
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeaderRow}>
                <h3 className={styles.sectionTitle}>{t('sections.internalIntegration')}</h3>
                <Switch
                  checked={integrationEnabled}
                  onChange={handleIntegrationToggle}
                />
              </div>

              <Paragraph type='secondary' className={styles.sectionDescription}>
                {t('descriptions.internalIntegration')}
              </Paragraph>

              <RepositoryInternalIntegrationPanel
                data={internalIntegrationPanelData}
                actions={{
                  onApiToggle: (key, checked) => {
                    handleApiToggle(key as RepoSettingsEditScreenIntegrationApiKey, checked);
                  },
                  onMattermostChannelTypeChange: (rowId, value) => {
                    handleChannelTypeChange(rowId, value as RepoSettingsEditScreenChannelType | undefined);
                  },
                  onMattermostChannelIdChange: handleChannelIdChange,
                  onMattermostLookup: handleChannelLookup,
                  onAddMattermostChannel: handleAddMattermostChannel,
                }}
              />
            </section>
          </div>
        </Form>

        <div className={styles.footerActions}>
          <Button className={styles.footerButton} onClick={handleCancel}>
            {t('actions.cancel')}
          </Button>
          <Button
            type='primary'
            className={styles.footerButton}
            disabled={!isDirty || isSubmitting}
            loading={isSubmitting}
            onClick={handleOpenSaveConfirm}
          >
            {t('actions.save')}
          </Button>
        </div>

        {showSavedAlert ? (
          <Alert
            type='info'
            showIcon
            className={styles.savedAlert}
            title={t('messages.submitSuccess')}
          />
        ) : null}
      </div>

      <BasicModal
        open={isLeaveConfirmOpen}
        title={t('modals.leave.title')}
        onCancel={closeLeaveConfirm}
        footer={(
          <>
            <BasicModal.CancelButton onClick={closeLeaveConfirm}>
              {t('modals.leave.cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton onClick={confirmLeave}>
              {t('modals.leave.confirm')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        <p>{t('modals.leave.descriptionLine1')}</p>
        <p>{t('modals.leave.descriptionLine2')}</p>
      </BasicModal>

      <BasicModal
        open={isSaveConfirmOpen}
        title={t('modals.save.title')}
        onCancel={() => setIsSaveConfirmOpen(false)}
        footer={(
          <>
            <BasicModal.CancelButton onClick={() => setIsSaveConfirmOpen(false)}>
              {t('modals.save.cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton onClick={() => void handleConfirmSave()}>
              {t('modals.save.confirm')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        <p>{t('modals.save.description')}</p>
      </BasicModal>
    </div>
  );
}
