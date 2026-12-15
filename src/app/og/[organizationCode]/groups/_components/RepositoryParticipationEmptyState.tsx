'use client';

import { Button, Empty, Flex, Typography } from 'antd';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import styles from './RepositoryParticipationEmptyState.module.css';

const { Text } = Typography;

export interface RepositoryParticipationEmptyStateProps {
  descriptionLines: readonly string[];
  actionLabel?: string;
  onAction?: () => void;
}

export default function RepositoryParticipationEmptyState({
  descriptionLines,
  actionLabel,
  onAction,
}: RepositoryParticipationEmptyStateProps) {
  return (
    <Flex vertical align="center" justify="center" className={styles.panel}>
      <Empty
        className={styles.emptyState}
        image={(<RepositoryEmptyStateImage />)}
        description={(
          <Flex vertical align="center" className={styles.description}>
            {descriptionLines.map((line, index) => (
              <Text
                key={`${index}-${line}`}
                type="secondary"
                className={styles.descriptionLine}
              >
                {line}
              </Text>
            ))}
          </Flex>
        )}
      />

      {actionLabel ? (
        <Button
          type="default"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      ) : null}
    </Flex>
  );
}
