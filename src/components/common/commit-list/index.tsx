'use client';

import { useMemo } from 'react';
import { Avatar, Button, Empty, Flex, Grid, List, Space, Typography, message, theme } from 'antd';
import { CopyOutlined, FolderOpenOutlined, UserOutlined } from '@/components/common/icons';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { useTranslations } from 'next-intl';
import { formatRelativeOrDate } from '@/lib/utils/date';
import type { PipelineStatus } from '@/types/merge-request';
import { copyToClipboard } from '@/lib/utils/clipboard';
import ProfileAvatar from '@/components/common/profile-avatar';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import { PipelineStatusTag } from '@/components/pipelines/common/pipeline-status';

const { Text } = Typography;

export type CommitListItem = {
  id: string;
  title: string;
  authorName: string;
  authorAvatarUrl?: string;
  committedAt: string;
  tags?: string[];
  pipelineStatus?: PipelineStatus;
};

export type CommitListActions = {
  onViewFiles?: (item: CommitListItem) => Promise<void> | void;
  onSelectCommit?: (item: CommitListItem) => Promise<void> | void;
};

export interface CommitListProps {
  items: CommitListItem[];
  actions?: CommitListActions;
  emptyMessage?: string;
  emptyClassName?: string;
  useUnifiedAvatar?: boolean;
}

const toDayKey = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return `invalid:${value}`;
  }
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toGroupTitle = (
  dayKey: string,
  tCommon: (key: string, values?: Record<string, string | number>) => string,
) => {
  if (dayKey.startsWith('invalid:')) {
    return dayKey.replace('invalid:', '');
  }
  const [year, month, day] = dayKey.split('-');
  return tCommon('commitList.groupTitle', { year, month, day });
};

const shortCommitId = (id: string) => id.slice(0, 8);

export default function CommitList({
  items,
  actions,
  emptyMessage,
  emptyClassName,
  useUnifiedAvatar = false,
}: CommitListProps) {
  const tCommon = useTranslations('common');
  const tRepo = useTranslations('repository');
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const isCompact = !screens.lg;
  const resolvedEmptyMessage = emptyMessage ?? tCommon('commitList.empty');
  const groupTitleLineHeight = Math.round(token.fontSizeLG * token.lineHeightLG);
  const metaLineHeight = Math.round(token.fontSize * token.lineHeight);

  const groupedItems = useMemo(() => {
    const sorted = items
      .map((item, index) => ({
        item,
        index,
        timestamp: new Date(item.committedAt).getTime(),
      }))
      .sort((a, b) => {
        const aInvalid = Number.isNaN(a.timestamp);
        const bInvalid = Number.isNaN(b.timestamp);
        if (aInvalid && bInvalid) {
          return a.index - b.index;
        }
        if (aInvalid) {
          return 1;
        }
        if (bInvalid) {
          return -1;
        }
        return b.timestamp - a.timestamp;
      });

    const groups: Array<{ dayKey: string; title: string; items: CommitListItem[] }> = [];
    sorted.forEach(({ item }) => {
      const dayKey = toDayKey(item.committedAt);
      const lastGroup = groups[groups.length - 1];
      if (!lastGroup || lastGroup.dayKey !== dayKey) {
        groups.push({
          dayKey,
          title: toGroupTitle(dayKey, tCommon),
          items: [item],
        });
        return;
      }
      lastGroup.items.push(item);
    });
    return groups;
  }, [items, tCommon]);

  const handleCopyCommitId = async (item: CommitListItem) => {
    const ok = await copyToClipboard(item.id);
    if (ok) {
      message.success(tCommon('commitList.copySuccess'));
    } else {
      message.error(tCommon('commitList.copyFailed'));
    }
  };

  const handleViewFiles = async (item: CommitListItem) => {
    if (!actions?.onViewFiles) {
      return;
    }
    try {
      await actions.onViewFiles(item);
    } catch {
      message.error(tCommon('commitList.viewFilesFailed'));
    }
  };

  const handleSelectCommit = async (item: CommitListItem) => {
    if (!actions?.onSelectCommit) {
      return;
    }
    try {
      await actions.onSelectCommit(item);
    } catch {
      message.error(tCommon('error.description'));
    }
  };

  if (items.length === 0) {
    return (
      <Empty
        className={emptyClassName}
        image={(<RepositoryEmptyStateImage />)}
        description={resolvedEmptyMessage}
      />
    );
  }

  return (
    <Flex vertical gap={token.margin}>
      {groupedItems.map((group) => (
        <section
          key={group.dayKey}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: token.marginXS,
          }}
        >
          <Text
            strong
            style={{
              color: token.colorTextHeading,
              fontSize: token.fontSizeLG,
              lineHeight: `${groupTitleLineHeight}px`,
            }}
          >
            {group.title}
          </Text>
          <List
            bordered
            dataSource={group.items}
            renderItem={(item) => (
              <List.Item
                key={item.id}
                style={{
                  padding: `${token.padding}px ${token.paddingLG}px`,
                  minHeight: token.controlHeightLG * 2,
                }}
              >
                <Flex
                  vertical={isCompact}
                  gap={isCompact ? token.marginSM : token.margin}
                  align={isCompact ? 'stretch' : 'center'}
                  justify="space-between"
                  style={{ width: '100%' }}
                >
                  <List.Item.Meta
                    avatar={(
                      useUnifiedAvatar ? (
                        <ProfileAvatar
                          name={item.authorName}
                          avatarSrc={item.authorAvatarUrl}
                          size={token.controlHeight}
                        />
                      ) : (
                        <Avatar
                          size={token.controlHeight}
                          src={item.authorAvatarUrl}
                          icon={<UserOutlined />}
                          style={{
                            background: token.colorPrimaryBg,
                            color: token.colorPrimaryText,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {item.authorName.slice(0, 1).toUpperCase()}
                        </Avatar>
                      )
                    )}
                    title={actions?.onSelectCommit ? (
                      <Button
                        type="text"
                        onClick={() => {
                          void handleSelectCommit(item);
                        }}
                        style={{
                          padding: 0,
                          height: 'auto',
                          color: token.colorText,
                          maxWidth: '100%',
                        }}
                      >
                        <Text
                          strong
                          ellipsis={{ tooltip: item.title }}
                          style={{
                            display: 'block',
                            fontSize: token.fontSizeLG,
                            lineHeight: `${groupTitleLineHeight}px`,
                            color: token.colorText,
                            margin: 0,
                          }}
                        >
                          {item.title}
                        </Text>
                      </Button>
                    ) : (
                      <Text
                        strong
                        ellipsis={{ tooltip: item.title }}
                        style={{
                          display: 'block',
                          fontSize: token.fontSizeLG,
                          lineHeight: `${groupTitleLineHeight}px`,
                          color: token.colorText,
                          margin: 0,
                        }}
                      >
                        {item.title}
                      </Text>
                    )}
                    description={(
                      <Text
                        type="secondary"
                        style={{
                          fontSize: token.fontSize,
                          lineHeight: `${metaLineHeight}px`,
                        }}
                      >
                        {tRepo('commitAuthor', { name: item.authorName })} {formatRelativeOrDate(item.committedAt, tCommon)}
                      </Text>
                    )}
                    style={{ margin: 0, minWidth: 0 }}
                  />

                  <Flex
                    wrap="wrap"
                    gap={token.marginXS}
                    align="center"
                    justify={isCompact ? 'flex-start' : 'flex-end'}
                  >
                    {item.tags?.map((tag, index) => (
                      <ShiTagLabel
                        key={`${item.id}-tag-${tag}-${index}`}
                        type="tag"
                        value={tag}
                      />
                    ))}
                    {item.pipelineStatus ? (
                      <PipelineStatusTag status={item.pipelineStatus} />
                    ) : null}
                    <Space.Compact size="small">
                      <Button
                        size="small"
                        style={{ color: token.colorTextSecondary }}
                      >
                        {shortCommitId(item.id)}
                      </Button>
                      <Button
                        size="small"
                        aria-label={tCommon('commitList.copyAriaLabel')}
                        icon={<CopyOutlined />}
                        onClick={() => {
                          void handleCopyCommitId(item);
                        }}
                      />
                      <Button
                        size="small"
                        aria-label={tCommon('commitList.viewFilesAriaLabel')}
                        disabled={!actions?.onViewFiles}
                        icon={<FolderOpenOutlined />}
                        onClick={() => {
                          void handleViewFiles(item);
                        }}
                      />
                    </Space.Compact>
                  </Flex>
                </Flex>
              </List.Item>
            )}
            style={{ borderRadius: token.borderRadiusLG }}
          />
        </section>
      ))}
    </Flex>
  );
}
