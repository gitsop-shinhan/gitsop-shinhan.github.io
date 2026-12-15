'use client';

import Image from 'next/image';
import { Button, Flex, Typography } from 'antd';
import { useTranslations } from 'next-intl';
import placeholderImage from '@/assets/images/repo-deployments-placeholder.png';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import styles from './RepoDeploymentsPlaceholder.module.css';

const { Text } = Typography;
export interface RepoDeploymentsPlaceholderProps {
  forceDark?: boolean;
  embedded?: boolean;
}

export default function RepoDeploymentsPlaceholder({
  forceDark = false,
  embedded = false,
}: RepoDeploymentsPlaceholderProps) {
  const tRepo = useTranslations('repository');
  const { resolvedThemeMode } = useThemeOverride();
  const isDark = forceDark || resolvedThemeMode === 'dark';

  return (
    <div className={`${styles.root} ${isDark ? styles.dark : ''} ${embedded ? styles.embedded : ''}`}>
      <div className={styles.imageWrap}>
        <Image
          src={placeholderImage}
          alt={tRepo('deploymentsPlaceholder.imageAlt')}
          fill
          sizes='191px'
          priority
          style={{ objectFit: 'contain' }}
        />
      </div>
      <Text className={styles.message}>{tRepo('deploymentsPlaceholder.message')}</Text>
      <Flex className={styles.actions}>
        <Button
          type='primary'
          size='large'
          className={styles.actionButton}
          aria-disabled
        >
          {tRepo('deploymentsPlaceholder.goProductionScm')}
        </Button>
        <Button
          type='primary'
          size='large'
          className={styles.actionButton}
          aria-disabled
        >
          {tRepo('deploymentsPlaceholder.goDevelopmentScm')}
        </Button>
      </Flex>
    </div>
  );
}
