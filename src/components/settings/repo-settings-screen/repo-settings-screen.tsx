'use client';

import type { CSSProperties } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  Input,
  Select,
  Switch,
  Tooltip,
  Typography,
  message,
  theme,
} from 'antd';
import { useTranslations } from 'next-intl';
import { QuestionCircleOutlined } from '@/components/common/icons';
import type { RepoSettingsScreenActions } from './actions';
import type {
  RepoSettingsScreenData,
  RepoSettingsScreenIntegrationApi,
  RepoSettingsScreenMattermostChannel,
} from './types';
import styles from './repo-settings-screen.module.css';

export interface RepoSettingsScreenProps {
  data: RepoSettingsScreenData;
  actions: RepoSettingsScreenActions;
}

const { Paragraph, Text } = Typography;

type RepoSettingsScreenIntegrationApiViewModel = RepoSettingsScreenIntegrationApi & {
  tooltip?: string;
};

function IntegrationApiRow({
  item,
}: {
  item: RepoSettingsScreenIntegrationApiViewModel;
}) {
  if (!item.tooltip) {
    return (
      <div className={styles.integrationApiRow}>
        <Checkbox checked={item.checked} disabled>
          {item.label}
        </Checkbox>
      </div>
    );
  }

  return (
    <div className={styles.integrationApiRow}>
      <Checkbox checked={item.checked} disabled>
        {item.label}
      </Checkbox>
      <Tooltip title={item.tooltip}>
        <QuestionCircleOutlined className={styles.integrationInfoIcon} />
      </Tooltip>
    </div>
  );
}

function MattermostChannelRow({
  row,
  typeLabel,
  channelIdLabel,
  emptyValue,
  channelTypeOptions,
}: {
  row: RepoSettingsScreenMattermostChannel;
  typeLabel: string;
  channelIdLabel: string;
  emptyValue: string;
  channelTypeOptions: Array<{ label: string; value: string }>;
}) {
  const channelType = row.channelType?.trim() || undefined;
  const channelId = row.channelId?.trim() || '';

  return (
    <div className={styles.integrationChannelRow}>
      <div className={styles.integrationControlField}>
        <Text className={styles.fieldLabel}>{typeLabel}</Text>
        <Select
          value={channelType}
          options={channelTypeOptions}
          placeholder={emptyValue}
          disabled
          variant='filled'
        />
      </div>

      <div className={styles.integrationControlField}>
        <Text className={styles.fieldLabel}>{channelIdLabel}</Text>
        <Input value={channelId} placeholder={emptyValue} disabled variant='filled' />
      </div>
    </div>
  );
}

export default function RepoSettingsScreen({ data, actions }: RepoSettingsScreenProps) {
  const t = useTranslations('repository.settingsPage');
  const tRepoCreate = useTranslations('repoCreate');
  const [messageApi, contextHolder] = message.useMessage();
  const { token } = theme.useToken();

  const emptyValue = t('emptyValue');
  const integrationApiItems = data.internalIntegration.apiItems.map((item) => ({
    ...item,
    label: t(`integrations.${item.key}`),
    tooltip: item.tooltipKey ? tRepoCreate(`tooltip.${item.tooltipKey}`) : undefined,
  }));
  const mattermostChannels = data.internalIntegration.mattermostChannels;
  const mattermostEnabled = integrationApiItems.some((item) => item.key === 'mattermost' && item.checked);
  const mattermostChannelTypeOptions = [
    { value: 'user', label: t('options.private') },
    { value: 'channel', label: t('options.team') },
    { value: 'private', label: t('options.private') },
    { value: 'team', label: t('options.team') },
  ];

  const screenStyle: CSSProperties = {
    ['--repo-settings-page-bg' as string]: token.colorBgBase,
    ['--repo-settings-panel-bg' as string]: token.colorBgContainer,
    ['--repo-settings-panel-bg-subtle' as string]: token.colorFillAlter,
    ['--repo-settings-panel-bg-muted' as string]: token.colorFillQuaternary,
    ['--repo-settings-panel-border' as string]: token.colorBorderSecondary,
    ['--repo-settings-text-secondary' as string]: token.colorTextSecondary,
    ['--repo-settings-text-tertiary' as string]: token.colorTextTertiary,
    ['--repo-settings-gap-sm' as string]: `${token.marginSM}px`,
    ['--repo-settings-gap-md' as string]: `${token.margin}px`,
    ['--repo-settings-gap-lg' as string]: `${token.marginLG}px`,
    ['--repo-settings-gap-xl' as string]: `${token.marginXL}px`,
    ['--repo-settings-gap-xs' as string]: `${token.marginXS}px`,
    ['--repo-settings-padding-sm' as string]: `${token.paddingSM}px`,
    ['--repo-settings-padding-md' as string]: `${token.padding}px`,
    ['--repo-settings-padding-lg' as string]: `${token.paddingLG}px`,
    ['--repo-settings-padding-xl' as string]: `${token.paddingXL}px`,
    ['--repo-settings-radius-sm' as string]: `${token.borderRadius}px`,
    ['--repo-settings-radius-lg' as string]: `${token.borderRadiusLG}px`,
    ['--repo-settings-title-size' as string]: `${token.fontSizeHeading4}px`,
    ['--repo-settings-title-line' as string]: `${token.lineHeightHeading4}`,
    ['--repo-settings-section-size' as string]: `${token.fontSizeHeading5}px`,
    ['--repo-settings-section-line' as string]: `${token.lineHeightHeading5}`,
    ['--repo-settings-text-size' as string]: `${token.fontSize}px`,
    ['--repo-settings-text-line' as string]: `${token.lineHeight}`,
    ['--repo-settings-caption-size' as string]: `${token.fontSizeSM}px`,
    ['--repo-settings-caption-line' as string]: `${token.lineHeightSM}`,
    ['--repo-settings-strong' as string]: `${token.fontWeightStrong}`,
    ['--repo-settings-control-sm' as string]: `${token.controlHeightSM}px`,
    ['--repo-settings-disabled-opacity' as string]: `${token.opacityLoading}`,
  };

  const handleRetry = async () => {
    try {
      await actions.onRetry();
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
    }
  };

  const handleEdit = async () => {
    try {
      await actions.onEdit();
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
    }
  };

  return (
    <div className={styles.screen} style={screenStyle}>
      {contextHolder}

      <div className={styles.shell}>
        <div className={styles.pageHeader}>
          <div className={styles.pageHeaderMain}>
            <h2 className={styles.pageTitle}>{t('title')}</h2>
          </div>

          <div className={styles.pageHeaderAction}>
            <Button size='small' onClick={() => void handleEdit()}>
              {t('actions.edit')}
            </Button>
          </div>
        </div>

        {data.errorMessage ? (
          <Alert
            type="error"
            showIcon
            title={data.errorMessage || t('error')}
            action={(
              <Button type='link' size='small' onClick={() => void handleRetry()}>
                {t('actions.retry')}
              </Button>
            )}
          />
        ) : null}

        <div className={styles.contentStack}>
          <section className={styles.section}>
            <div className={styles.sectionHeaderRow}>
              <h3 className={styles.sectionTitle}>{t('sections.internalIntegration')}</h3>
              <Switch checked={data.internalIntegration.enabled} disabled />
            </div>

            <div
              className={styles.sectionPanel}
              aria-disabled={!data.internalIntegration.enabled}
            >
              <div className={styles.integrationHeader}>
                <Text className={styles.panelTitle}>{t('fields.gitApisTitle')}</Text>
                <Paragraph className={styles.panelDescription}>
                  {t('fields.gitApisDescription')}
                </Paragraph>
              </div>

              <div className={styles.integrationBody}>
                {integrationApiItems.map((item) => (
                  <div key={item.key} className={styles.integrationItem}>
                    <IntegrationApiRow item={item} />

                    {item.key === 'mattermost' && mattermostEnabled && mattermostChannels.length > 0 ? (
                      <div className={styles.integrationChannelStack}>
                        {mattermostChannels.map((row) => (
                          <MattermostChannelRow
                            key={row.key}
                            row={row}
                            typeLabel={t('fields.channelType')}
                            channelIdLabel={t('fields.mattermostChannelId')}
                            emptyValue={emptyValue}
                            channelTypeOptions={mattermostChannelTypeOptions}
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
