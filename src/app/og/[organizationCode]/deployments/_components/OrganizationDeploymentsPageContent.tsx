'use client';

import { Typography, Breadcrumb } from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { useTranslations } from 'next-intl';
import RepoDeploymentsPlaceholder from '@/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoDeploymentsPlaceholder';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import styles from './OrganizationDeploymentsPageContent.module.css';

const { Title } = Typography;

export interface OrganizationDeploymentsPageContentProps {
  forceDark?: boolean;
}

export default function OrganizationDeploymentsPageContent({
  forceDark = false,
}: OrganizationDeploymentsPageContentProps) {
  const tNav = useTranslations('nav');
  const { resolvedThemeMode } = useThemeOverride();
  const isDark = forceDark || resolvedThemeMode === 'dark';
  const figmaTheme = isDark ? darkFigmaTokens : lightFigmaTokens;

  return (
    <div className={`${styles.page} content-1604-fixed ${isDark ? styles.dark : ''}`}>
      <Breadcrumb items={toAntdBreadcrumbItems([
          { label: tNav('deployTransfer') },
        ])} className={styles.breadcrumb} />
      <div className={styles.header}>
        <Title
          level={2}
          className={styles.title}
          style={{ color: figmaTheme.token.colorText }}
        >
          {tNav('deployTransfer')}
        </Title>
      </div>
      <section
        className={styles.card}
        style={{
          backgroundColor: figmaTheme.token.colorFillAlter,
          borderColor: figmaTheme.token.colorBorderSecondary,
        }}
      >
        <RepoDeploymentsPlaceholder forceDark={forceDark} embedded />
      </section>
    </div>
  );
}
