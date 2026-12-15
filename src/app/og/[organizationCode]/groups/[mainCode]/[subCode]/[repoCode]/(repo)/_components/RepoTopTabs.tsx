'use client';

import { Tabs } from 'antd';
import type { TabsProps } from 'antd';
import { useTranslations } from 'next-intl';
import styles from '../layout.module.css';
import { unsavedChangesNavigationProps } from '@/lib/unsaved-changes-navigation';

export type RepoTopTabKey =
  | 'files'
  | 'merge-requests'
  | 'pipelines'
  | 'commits'
  | 'branches'
  | 'git-graph'
  | 'tags'
  | 'security'
  | 'settings';

export type RepoTopTabItem = {
  key: RepoTopTabKey;
  label: string;
};

export interface RepoTopTabsProps {
  activeKey: RepoTopTabKey;
  items: RepoTopTabItem[];
  onTabClick: (key: RepoTopTabKey) => void;
}

export default function RepoTopTabs({
  activeKey,
  items,
  onTabClick,
}: RepoTopTabsProps) {
  const tRepo = useTranslations('repository');
  const tabItems: TabsProps['items'] = items.map((item) => ({
    key: item.key,
    label: (
      <span className={styles.repoTabLabel} {...unsavedChangesNavigationProps}>
        {item.label}
      </span>
    ),
  }));

  return (
    <nav aria-label={tRepo('topTabsNavigationAriaLabel')}>
      <Tabs
        className={styles.repoTabs}
        tabBarGutter={32}
        activeKey={activeKey}
        items={tabItems}
        onChange={(key) => onTabClick(key as RepoTopTabKey)}
      />
    </nav>
  );
}
