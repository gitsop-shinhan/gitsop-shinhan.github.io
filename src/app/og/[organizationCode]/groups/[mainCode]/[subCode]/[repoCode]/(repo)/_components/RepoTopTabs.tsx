'use client';

import { Space, Tabs } from 'antd';
import type { TabsProps } from 'antd';
import { useTranslations } from 'next-intl';
import { AppIcon } from '@/components/common/icons';
import type { AppIconName } from '@/components/common/icons';
import { unsavedChangesNavigationProps } from '@/lib/unsaved-changes-navigation';

export type RepoTopTabKey =
  | 'files'
  | 'merge-requests'
  | 'deployments'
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
  iconName?: AppIconName;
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
      <span {...unsavedChangesNavigationProps}>
        <Space size={4} align="center">
          {item.iconName ? (
            <AppIcon
              name={item.iconName}
              aria-hidden="true"
            />
          ) : null}
          <span>{item.label}</span>
        </Space>
      </span>
    ),
  }));

  return (
    <nav aria-label={tRepo('topTabsNavigationAriaLabel')}>
      <Tabs
        activeKey={activeKey}
        items={tabItems}
        onChange={(key) => onTabClick(key as RepoTopTabKey)}
      />
    </nav>
  );
}
