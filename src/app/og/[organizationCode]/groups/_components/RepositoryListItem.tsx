'use client';

import type { CSSProperties } from 'react';
import { Button, Flex, Typography, theme } from 'antd';
import {
  BranchesOutlined,
  PullRequestOutlined,
} from '@/components/common/icons';
import ShiIcon_Git from '@/components/common/shi-icon/git';
import CommonStatusTag, { type StatusTagTone } from '@/components/common/shi-tag/status';
import ShiListElementStar from '@/components/common/shi-list-element-star';
import styles from './RepositoryListItem.module.css';
import { renderHighlightedQueryText } from './highlight-query-text';

const { Text } = Typography;

export interface RepositoryListItemProps {
  name: string;
  highlightQuery?: string;
  parentGroupNm?: string;
  groupNm?: string;
  createdAtLabel: string;
  branchCount: number | string;
  mrCount: number | string;
  isFavorited: boolean;
  onClick: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
  statusTag?: { label: string; tone: StatusTagTone };
}

export default function RepositoryListItem({
  name,
  highlightQuery = '',
  parentGroupNm,
  groupNm,
  createdAtLabel,
  branchCount,
  mrCount,
  isFavorited,
  onClick,
  onToggleFavorite,
  statusTag,
}: RepositoryListItemProps) {
  const { token } = theme.useToken();
  const extendedToken = token as typeof token & {
    shiColorNeutral9?: string;
  };
  const styleVars = {
    '--groups-row-meta-color': extendedToken.shiColorNeutral9 ?? token.colorTextSecondary,
  } as CSSProperties;
  const groupPath = [parentGroupNm, groupNm].filter(Boolean).join(' / ');
  const shouldShowPathLabel = Boolean(groupPath);
  const renderHighlightedName = renderHighlightedQueryText(
    name,
    highlightQuery,
    styles.nameHighlight,
  );

  return (
    <div
      className={styles.item}
      style={styleVars}
      onClick={onClick}
    >
      <ShiIcon_Git variant="repository" />

      <div className={styles.content}>
        <Flex align="center" className={styles.headerRow}>
          <Text
            strong
            ellipsis={{ tooltip: name }}
            className={styles.name}
          >
            {renderHighlightedName}
          </Text>
          {statusTag && (
            <CommonStatusTag
              className={styles.statusTag}
              label={statusTag.label}
              tone={statusTag.tone}
            />
          )}
          {shouldShowPathLabel ? (
            <Text type="secondary" className={styles.pathLabel}>
              {groupPath}
            </Text>
          ) : null}
        </Flex>
      </div>

      <Flex align="center" className={styles.meta}>
        <Text type="secondary" className={styles.createdAt}>
          {createdAtLabel}
        </Text>

        <Flex align="center" className={styles.stats}>
          <Flex align="center" className={styles.stat}>
            <BranchesOutlined className={styles.statIcon} />
            <Text type="secondary" className={styles.statText}>
              {branchCount}
            </Text>
          </Flex>
          <Flex align="center" className={styles.stat}>
            <PullRequestOutlined className={styles.statIcon} />
            <Text type="secondary" className={styles.statText}>
              {mrCount}
            </Text>
          </Flex>
        </Flex>
      </Flex>

      <Button
        type="text"
        size="medium"
        shape="circle"
        className={styles.favoriteButton}
        icon={
          <ShiListElementStar
            active={isFavorited}
            inactiveColor='var(--groups-row-meta-color)'
            activeColor={token.colorPrimary}
          />
        }
        onClick={onToggleFavorite}
      />
    </div>
  );
}
