'use client';

import type { CSSProperties } from 'react';
import {
  Button,
  Checkbox,
  Input,
  Select,
  Tooltip,
  Typography,
  theme,
} from 'antd';
import {
  CheckCircleFilled,
  CloseCircleFilled,
  PlusOutlined,
} from '@ant-design/icons';
import { QuestionCircleOutlined } from '@/components/common/icons';
import type {
  RepositoryInternalIntegrationPanelActions,
  RepositoryInternalIntegrationPanelData,
  RepositoryInternalIntegrationPanelHelperTone,
  RepositoryInternalIntegrationPanelStatusIcon,
} from './types';
import styles from './repository-internal-integration-panel.module.css';

const { Text } = Typography;

export type RepositoryInternalIntegrationPanelProps = {
  data: RepositoryInternalIntegrationPanelData;
  actions: RepositoryInternalIntegrationPanelActions;
};

function FieldLabel({
  label,
  required = false,
}: {
  label: string;
  required?: boolean;
}) {
  return (
    <span className={styles.fieldLabel}>
      {required ? <span className={styles.requiredMark}>*</span> : null}
      {label}
    </span>
  );
}

function resolveTextType(tone?: RepositoryInternalIntegrationPanelHelperTone) {
  return tone ?? 'secondary';
}

function StatusIcon({
  status,
}: {
  status?: RepositoryInternalIntegrationPanelStatusIcon;
}) {
  if (status === 'success') {
    return <CheckCircleFilled className={styles.successIcon} />;
  }

  if (status === 'error') {
    return <CloseCircleFilled className={styles.errorIcon} />;
  }

  return <span className={styles.inputStatusIconPlaceholder} />;
}

export default function RepositoryInternalIntegrationPanel({
  data,
  actions,
}: RepositoryInternalIntegrationPanelProps) {
  const { token } = theme.useToken();
  const isViewMode = data.mode === 'view';
  const controlsDisabled = Boolean(data.disabled || isViewMode);

  const panelStyle: CSSProperties = {
    ['--integration-panel-bg' as string]: token.colorFillAlter,
    ['--integration-panel-button-bg' as string]: token.colorFillSecondary,
    ['--integration-panel-button-bg-hover' as string]: token.colorFill,
    ['--integration-panel-text-primary' as string]: token.colorText,
    ['--integration-panel-text-secondary' as string]: token.colorTextSecondary,
    ['--integration-panel-color-success' as string]: token.colorSuccess,
    ['--integration-panel-color-error' as string]: token.colorError,
    ['--integration-panel-gap-xs' as string]: `${token.marginXS}px`,
    ['--integration-panel-gap-sm' as string]: `${token.marginSM}px`,
    ['--integration-panel-gap-md' as string]: `${token.margin}px`,
    ['--integration-panel-gap-lg' as string]: `${token.marginLG}px`,
    ['--integration-panel-padding-lg' as string]: `${token.paddingLG}px`,
    ['--integration-panel-indent' as string]: `${token.paddingLG}px`,
    ['--integration-panel-radius-lg' as string]: `${token.borderRadiusLG}px`,
    ['--integration-panel-control-height' as string]: `${token.controlHeight}px`,
    ['--integration-panel-icon-size' as string]: `${token.fontSize}px`,
    ['--integration-panel-status-icon-size' as string]: `${token.fontSize}px`,
    ['--integration-panel-text-size' as string]: `${token.fontSize}px`,
    ['--integration-panel-text-line' as string]: `${token.lineHeight}`,
    ['--integration-panel-strong' as string]: `${token.fontWeightStrong}`,
    ['--integration-panel-disabled-opacity' as string]: `${token.opacityLoading}`,
    ['--integration-panel-type-width' as string]: '218px',
    ['--integration-panel-channel-id-width' as string]: '758px',
    ['--integration-panel-button-width' as string]: '78px',
    ['--integration-panel-type-to-id-gap' as string]: '16px',
    ['--integration-panel-id-to-button-gap' as string]: '8px',
  };

  const mattermost = data.mattermost;
  const mattermostVisible = Boolean(
    mattermost
    && data.apiItems.some((item) => item.key === mattermost.apiKey && item.checked),
  );
  const mattermostDetailsVisible = Boolean(
    mattermostVisible
    && mattermost
    && (!isViewMode || mattermost.rows.length > 0),
  );

  return (
    <div className={styles.panel} style={panelStyle} aria-disabled={Boolean(data.disabled && !isViewMode)}>
      <div className={styles.panelHeader}>
        <Text className={styles.panelTitle}>{data.panelTitle}</Text>
        {data.panelDescription ? (
          <Text type='secondary' className={styles.panelDescription}>
            {data.panelDescription}
          </Text>
        ) : null}
      </div>

      <div className={styles.apiCheckboxGroup}>
        <div className={styles.apiCheckboxStack}>
          {data.apiItems.map((item) => (
            <div key={item.key} className={styles.apiOption}>
              <Checkbox
                checked={item.checked}
                disabled={Boolean(controlsDisabled || item.disabled)}
                onChange={(event) => actions.onApiToggle?.(item.key, event.target.checked)}
              >
                <span className={styles.apiLabel}>
                  <span>{item.label}</span>
                  {item.tooltip ? (
                    <Tooltip title={item.tooltip}>
                      <QuestionCircleOutlined className={styles.tooltipIcon} />
                    </Tooltip>
                  ) : null}
                </span>
              </Checkbox>

              {mattermostDetailsVisible && mattermost && item.key === mattermost.apiKey ? (
                <div className={styles.mattermostStack}>
                  {mattermost.rows.map((row) => (
                    <div key={row.id} className={styles.mattermostRow}>
                      <div className={`${styles.mattermostField} ${styles.mattermostTypeField}`}>
                        <FieldLabel label={mattermost.channelTypeLabel} required={!isViewMode} />
                        {isViewMode ? (
                          <div className={styles.readonlyValue}>{row.channelType || '-'}</div>
                        ) : (
                          <Select
                            value={row.channelType}
                            placeholder={mattermost.channelTypePlaceholder}
                            options={mattermost.channelTypeOptions}
                            status={row.channelTypeInvalid ? 'error' : undefined}
                            disabled={Boolean(controlsDisabled || row.fieldsDisabled)}
                            onChange={(value) => actions.onMattermostChannelTypeChange?.(row.id, value)}
                          />
                        )}
                        {row.channelTypeHelperText ? (
                          <Text type={resolveTextType(row.channelTypeHelperTone)} className={styles.helperText}>
                            {row.channelTypeHelperText}
                          </Text>
                        ) : null}
                      </div>

                      <div className={styles.mattermostLookupGroup}>
                        <FieldLabel label={mattermost.channelIdLabel} required={!isViewMode} />

                        {isViewMode ? (
                          <div className={styles.readonlyValue}>{row.channelId || '-'}</div>
                        ) : (
                          <div className={styles.mattermostLookupControlRow}>
                            <div className={styles.mattermostField}>
                              <Input
                                value={row.channelId}
                                placeholder={mattermost.channelIdPlaceholder}
                                status={row.channelIdInvalid ? 'error' : undefined}
                                disabled={Boolean(controlsDisabled || row.fieldsDisabled)}
                                suffix={(
                                  <span className={styles.inputStatusIconSlot} aria-hidden='true'>
                                    <StatusIcon status={row.statusIcon} />
                                  </span>
                                )}
                                onChange={(event) => actions.onMattermostChannelIdChange?.(row.id, event.target.value)}
                              />
                            </div>

                            <div className={styles.lookupButtonWrap}>
                              <Button
                                className={styles.lookupButton}
                                loading={row.lookupLoading}
                                disabled={Boolean(controlsDisabled || row.lookupDisabled)}
                                onClick={() => actions.onMattermostLookup?.(row.id)}
                              >
                                {row.lookupButtonLabel}
                              </Button>
                            </div>
                          </div>
                        )}

                        {row.helperText ? (
                          <Text type={resolveTextType(row.helperTone)} className={styles.helperText}>
                            {row.helperText}
                          </Text>
                        ) : null}
                      </div>
                    </div>
                  ))}

                  {!isViewMode ? (
                    <Button
                      icon={<PlusOutlined />}
                      aria-label={mattermost.addChannelButtonLabel}
                      title={mattermost.addChannelButtonLabel}
                      onClick={() => actions.onAddMattermostChannel?.()}
                      disabled={Boolean(controlsDisabled || mattermost.addChannelButtonDisabled)}
                      className={styles.addChannelButton}
                    >
                      {mattermost.addChannelButtonLabel}
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
