'use client';

import type { CSSProperties } from 'react';
import { Button, Flex, Typography, Spin, theme } from 'antd';
import {
  ShiIconGitRepository,
  UserOutlined,
} from '@/components/common/icons';
import ShiListElementStar from '@/components/common/shi-list-element-star';

import ShiIcon_Git from '@/components/common/shi-icon/git';
import styles from './GroupListItem.module.css';
import { renderHighlightedQueryText } from './highlight-query-text';

const { Text } = Typography;

export interface GroupListItemProps {
  name: string;
  highlightQuery?: string;
  variant: 'root' | 'sub';
  projectCount: number | null;
  memberCount?: number | null;
  isFavorited: boolean;
  onClick: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
}

export default function GroupListItem({
  name,
  highlightQuery = '',
  variant,
  projectCount,
  memberCount,
  isFavorited,
  onClick,
  onToggleFavorite,
}: GroupListItemProps) {
  const { token } = theme.useToken();
  const extendedToken = token as typeof token & {
    shiColorNeutral9?: string;
  };
  const styleVars = {
    '--groups-row-meta-color': extendedToken.shiColorNeutral9 ?? token.colorTextSecondary,
  } as CSSProperties;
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
      <ShiIcon_Git variant={variant} />

      <div className={styles.content}>
        <Text
          strong
          ellipsis={{ tooltip: name }}
          className={styles.name}
        >
          {renderHighlightedName}
        </Text>
      </div>

      <Flex align="center" className={styles.meta}>
        <Flex align="center" className={styles.stat}>
          <ShiIconGitRepository className={styles.repositoryIcon} />
          {projectCount === null ? (
            <Spin size="small" />
          ) : (
            <Text type="secondary" className={styles.statText}>
              {projectCount}
            </Text>
          )}
        </Flex>

        {memberCount !== undefined ? (
          <Flex align="center" className={styles.stat}>
            <UserOutlined className={styles.statIcon} />
            {memberCount === null ? (
              <Spin size="small" />
            ) : (
              <Text type="secondary" className={styles.statText}>
                {memberCount}
              </Text>
            )}
          </Flex>
        ) : null}
      </Flex>

      <Button
        type="text"
        size="middle"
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
