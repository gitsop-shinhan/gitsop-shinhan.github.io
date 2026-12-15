'use client';

import type { CSSProperties, ReactNode } from 'react';
import { App, Button, Card, Empty, Flex, Skeleton, Typography, theme } from 'antd';
import {
  BranchesOutlined,
  CopyOutlined,
  LeftOutlined,
  PullRequestOutlined,
  ShiIconGitCommitLine,
  TagOutlined,
} from '@/components/common/icons';
import { useTranslations } from 'next-intl';
import { getRelativeTime } from '@/lib/utils/date';
import { toPipelineDisplayIid } from '@/lib/normalizers/pipeline-route';
import { copyToClipboard } from '@/lib/utils/clipboard';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { ShiTagLabel, type ShiTagLabelType } from '@/components/common/shi-tag/labels';
import ProfileAvatar from '@/components/common/profile-avatar';
import PipelineStageSummary from '@/components/pipelines/common/pipeline-stage-summary';
import {
  PipelineStatusIcon,
  pipelineStatusI18nKeyMap,
} from '@/components/pipelines/common/pipeline-status';
import type { CommitDetailScreenActions } from './actions';
import type { CommitDetailScreenData } from './types';
import ChangesTab from '@/components/merge-requests/mr-detail-screen/tabs/changes-tab';
import styles from './commit-detail-screen.module.css';

const { Link, Title, Text } = Typography;

type CommitDetailStyleVars = CSSProperties & {
  '--commit-detail-gap'?: string;
  '--commit-detail-header-gap'?: string;
  '--commit-detail-meta-gap'?: string;
  '--commit-detail-section-gap'?: string;
  '--commit-detail-card-padding-inline'?: string;
  '--commit-detail-card-padding-block'?: string;
  '--commit-detail-row-gap'?: string;
  '--commit-detail-row-min-height'?: string;
  '--commit-detail-label-width'?: string;
  '--commit-detail-value-gap'?: string;
  '--commit-detail-chip-gap'?: string;
  '--commit-detail-icon-button-size'?: string;
  '--commit-detail-avatar-size'?: string;
  '--commit-detail-empty-min-height'?: string;
};

type RelationRowDefinition = {
  key: 'parent' | 'relatedBranches' | 'relatedTags' | 'relatedMergeRequests';
  label: string;
  icon: ReactNode;
  type?: ShiTagLabelType;
  valueMode: 'plain' | 'chip';
  values: Array<{
    key: string;
    label: string;
    onClick?: () => void;
  }>;
  emptyLabel?: string;
  emptyMode: 'label' | 'message';
};

export interface CommitDetailScreenProps {
  data: CommitDetailScreenData;
  actions: CommitDetailScreenActions;
  isMetaLoading?: boolean;
  isChangesLoading?: boolean;
}

const shortCommitId = (value: string) => value.slice(0, 8);

const renderRelationValue = (
  type: ShiTagLabelType,
  value: {
    key: string;
    label: string;
    onClick?: () => void;
  },
) => {
  if (!value.label.trim()) {
    return null;
  }

  return (
    <ShiTagLabel
      key={`${type}-${value.key}`}
      type={type}
      value={type === 'commit' ? shortCommitId(value.label) : value.label}
      className={styles.relationChip}
      onClick={value.onClick}
    />
  );
};

export default function CommitDetailScreen({
  data,
  actions,
  isMetaLoading = false,
  isChangesLoading = false,
}: CommitDetailScreenProps) {
  const { message } = App.useApp();
  const t = useTranslations('repository.commitPage.detail');
  const tCommon = useTranslations('common');
  const { token } = theme.useToken();
  const styleVars: CommitDetailStyleVars = {
    '--commit-detail-gap': `${token.marginLG}px`,
    '--commit-detail-header-gap': `${token.marginXS}px`,
    '--commit-detail-meta-gap': `${token.marginXS}px`,
    '--commit-detail-section-gap': `${token.marginSM}px`,
    '--commit-detail-card-padding-inline': `${token.paddingLG}px`,
    '--commit-detail-card-padding-block': `${token.paddingSM}px`,
    '--commit-detail-row-gap': `${token.marginSM}px`,
    '--commit-detail-row-min-height': `${token.controlHeightLG + token.paddingSM}px`,
    '--commit-detail-label-width': '220px',
    '--commit-detail-value-gap': `${token.marginXS}px`,
    '--commit-detail-chip-gap': `${token.marginXXS}px`,
    '--commit-detail-icon-button-size': `${token.controlHeight}px`,
    '--commit-detail-avatar-size': `${token.controlHeight}px`,
    '--commit-detail-empty-min-height': `${token.controlHeightLG * 6}px`,
  };
  const writtenAtLabel = data.committedAt
    ? t('writtenAt', { relative: getRelativeTime(data.committedAt, tCommon) })
    : '';
  const pipelineStatusLabel = data.relatedPipeline
    ? t(`pipelineStatus.${pipelineStatusI18nKeyMap[data.relatedPipeline.status]}`)
    : '';
  const pipelineStartedAtLabel = data.relatedPipeline?.startedAt
    ? getRelativeTime(data.relatedPipeline.startedAt, tCommon)
    : '';
  const relationRows: RelationRowDefinition[] = [
    {
      key: 'parent',
      label: t('parent'),
      icon: <ShiIconGitCommitLine aria-hidden />,
      valueMode: 'plain',
      values: data.parentCommitId
        ? [{
          key: data.parentCommitId,
          label: data.parentCommitId,
          onClick: () => {
            void actions.onOpenParentCommit(data.parentCommitId!);
          },
        }]
        : [],
      emptyMode: 'label',
    },
    {
      key: 'relatedBranches',
      label: t('relatedBranches'),
      icon: <BranchesOutlined aria-hidden />,
      type: 'branch_single',
      valueMode: 'chip',
      values: data.relatedBranches.map((branchName) => ({
        key: branchName,
        label: branchName,
        onClick: () => {
          void actions.onOpenRelatedBranch(branchName);
        },
      })),
      emptyLabel: t('noRelatedBranches'),
      emptyMode: 'message',
    },
    {
      key: 'relatedTags',
      label: t('relatedTags'),
      icon: <TagOutlined aria-hidden />,
      type: 'tag',
      valueMode: 'chip',
      values: data.relatedTags.map((tag) => ({
        key: `${tag.name}-${tag.targetSha}`,
        label: tag.name,
        onClick: () => {
          void actions.onOpenRelatedTag(tag.name, tag.targetSha);
        },
      })),
      emptyLabel: t('noRelatedTags'),
      emptyMode: 'message',
    },
    {
      key: 'relatedMergeRequests',
      label: t('relatedMergeRequests'),
      icon: <PullRequestOutlined aria-hidden />,
      type: 'mr',
      valueMode: 'chip',
      values: data.relatedMergeRequests.map((mergeRequest) => ({
        key: `${mergeRequest.requestId}-${mergeRequest.label}`,
        label: mergeRequest.label,
        onClick: () => {
          void actions.onOpenRelatedMergeRequest(mergeRequest.requestId);
        },
      })),
      emptyLabel: t('noRelatedMergeRequests'),
      emptyMode: 'message',
    },
  ];

  const handleCopyCommitId = async () => {
    const ok = await copyToClipboard(data.commitId);
    if (ok) {
      message.success(t('copySuccess'));
    } else {
      message.error(t('copyFailed'));
    }
  };

  return (
    <div className={styles.screen} style={styleVars}>
      <div className={`${styles.metaSection} content-flexible`}>
        <section className={styles.headerSection}>
          <div className={styles.headerRow}>
            <Button
              type="default"
              shape="circle"
              icon={<LeftOutlined />}
              className={styles.iconButton}
              aria-label={t('backToList')}
              onClick={() => void actions.onBackToList()}
            />

            <div className={styles.titleBlock}>
              {isMetaLoading ? (
                <Skeleton.Input active block size="default" />
              ) : (
                <Title level={2} className={styles.title}>
                  {data.title}
                </Title>
              )}
            </div>
          </div>

          <div className={styles.metaLine}>
            {isMetaLoading ? (
              <Flex align="center" gap={token.marginSM}>
                <Skeleton.Button active size="small" />
                <Skeleton.Input active size="small" />
                <Skeleton.Avatar active size="small" shape="circle" />
              </Flex>
            ) : (
              <div className={styles.metaContent}>
                <div className={styles.metaPrimary}>
                  <Text strong>{t('commitLabel')}</Text>
                  <div className={styles.commitTagGroup}>
                    <span className={styles.commitShaInline}>
                      <span className={styles.commitShaText}>{shortCommitId(data.commitId)}</span>
                    </span>
                    <Button
                      type="text"
                      size="small"
                      icon={<CopyOutlined />}
                      aria-label={t('copy')}
                      className={styles.inlineCopyButton}
                      onClick={() => void handleCopyCommitId()}
                    />
                  </div>
                </div>
                {writtenAtLabel ? (
                  <Text type="secondary">{writtenAtLabel}</Text>
                ) : null}
                <div className={styles.authorMeta}>
                  <ProfileAvatar
                    name={data.authorName}
                    avatarSrc={data.authorAvatarUrl}
                    size={token.controlHeight}
                  />
                  <Text>{data.authorName || '-'}</Text>
                </div>
              </div>
            )}
          </div>
        </section>

        <Card
          className={styles.relationsCard}
          styles={{ body: { padding: 0, backgroundColor: token.colorBgLayout } }}
        >
          {isMetaLoading ? (
            <div className={styles.relationsLoading}>
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={`relation-skeleton-${index}`} className={styles.relationRow}>
                  <div className={styles.relationLabel}>
                    <Skeleton.Input active size="small" />
                  </div>
                  <div className={styles.relationValues}>
                    <Skeleton.Button active size="small" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {relationRows.map((row) => (
                <div key={row.key} className={styles.relationRow}>
                  {row.values.length > 0 ? (
                    <>
                      <div className={styles.relationContent}>
                        <span className={styles.relationIcon}>{row.icon}</span>
                        <Text className={styles.relationTitle}>{row.label}</Text>
                      </div>
                      <div className={styles.relationValueSide}>
                        {row.valueMode === 'plain' ? (
                          row.values.map((value) => (
                            value.onClick ? (
                              <Link
                                key={`${row.key}-${value.key}`}
                                className={styles.relationPlainValue}
                                onClick={value.onClick}
                              >
                                {shortCommitId(value.label)}
                              </Link>
                            ) : (
                              <span key={`${row.key}-${value.key}`} className={styles.relationPlainValue}>
                                {shortCommitId(value.label)}
                              </span>
                            )
                          ))
                        ) : (
                          <div className={styles.relationValues}>
                            {row.values.map((value) => renderRelationValue(row.type!, value))}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className={styles.relationContent}>
                      <span className={styles.relationIcon}>{row.icon}</span>
                      {row.emptyMode === 'label' ? (
                        <Text className={styles.relationTitle}>{row.label}</Text>
                      ) : (
                        <Text type="secondary" className={styles.relationEmptyText}>
                          {row.emptyLabel}
                        </Text>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {data.relatedPipeline ? (
                <div className={`${styles.relationRow} ${styles.pipelineRow}`}>
                  <div className={styles.pipelineSummary}>
                    <PipelineStatusIcon
                      status={data.relatedPipeline.status}
                      title={pipelineStatusLabel}
                      ariaLabel={pipelineStatusLabel}
                      hoverable={false}
                      className={styles.pipelineStatusIcon}
                    />
                    <div className={styles.pipelineTextBlock}>
                      <div className={styles.pipelineHeadline}>
                        <Text className={styles.pipelineLabel}>{t('pipeline')}</Text>
                        <Link
                          className={styles.pipelineLink}
                          onClick={() => {
                            void actions.onOpenPipeline(data.relatedPipeline?.iid ?? '');
                          }}
                        >
                          #{toPipelineDisplayIid(data.relatedPipeline.iid)}
                        </Link>
                        <Text className={styles.pipelineStatusText}>{pipelineStatusLabel}</Text>
                      </div>
                      {pipelineStartedAtLabel ? (
                        <Text type="secondary" className={styles.pipelineTimeText}>
                          {pipelineStartedAtLabel}
                        </Text>
                      ) : null}
                    </div>
                  </div>
                  <div className={styles.pipelineStages}>
                    <PipelineStageSummary
                      stages={data.relatedPipeline.stages}
                      pipelineDetail={data.relatedPipeline.pipelineDetail}
                    />
                  </div>
                </div>
              ) : null}
            </>
          )}
        </Card>
      </div>

      <section className={`${styles.changesSection} content-flexible`}>
        <div className={styles.changesPanel}>
          {isChangesLoading ? (
            <>
              <Title level={4} className={styles.sectionTitle}>
                {t('changes')}
              </Title>
              <Card styles={{ body: { padding: token.paddingLG } }}>
                <Skeleton active paragraph={{ rows: 8 }} />
              </Card>
            </>
          ) : data.changes.length > 0 ? (
            <ChangesTab
              previews={data.changes}
              enableComments={false}
              initialViewType="split"
              toolbarMode="summary"
              summaryHeaderTitle={(
                <Title level={4} className={styles.sectionTitle}>
                  {t('changes')}
                </Title>
              )}
            />
          ) : (
            <>
              <Title level={4} className={styles.sectionTitle}>
                {t('changes')}
              </Title>
              <Card className={styles.emptyCard} styles={{ body: { padding: token.paddingLG } }}>
                <Empty image={(<RepositoryEmptyStateImage />)} description={t('noChanges')} />
              </Card>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
