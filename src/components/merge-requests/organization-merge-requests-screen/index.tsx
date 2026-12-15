'use client';

import {
  useMemo,
  useState,
} from 'react';
import {
  Button,
  Empty,
  Flex,
  Input,
  Select,
  Spin,
  Tabs,
  Typography,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { DownOutlined, UpOutlined } from '@/components/common/icons';
import SolPagination from '@/components/common/sol-pagination';
import { useTranslations } from 'next-intl';
import TabCountBadge from '@/components/common/tab-count-badge';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import TableMR from '@/components/merge-requests/table-mr';
import { createTableMRActions } from '@/components/merge-requests/table-mr/actions';
import TempProgress_TableLoading from '@/components/common/temp-progress/table-loading';
import ListMR from '@/components/merge-requests/list-mr';
import type { OrganizationMergeRequestsScreenActions } from './actions';
import {
  MR_RANGE_KEYS,
  type MyMRTabKey,
  type MRListTabKey,
  type MRRangeKey,
  type OrganizationMergeRequestsScreenData,
} from './types';
import styles from './index.module.css';

const { Title } = Typography;

const myMRTabDefs: { key: MyMRTabKey; i18nKey: string }[] = [
  { key: 'mergeable', i18nKey: 'tabs.mergeable' },
  { key: 'pendingApproval', i18nKey: 'tabs.pendingApproval' },
  { key: 'approvalNeeded', i18nKey: 'tabs.approvalNeeded' },
  { key: 'rejected', i18nKey: 'tabs.rejected' },
];

const mrListTabDefs: { key: MRListTabKey; i18nKey: string }[] = [
  { key: 'open', i18nKey: 'state.open' },
  { key: 'merged', i18nKey: 'state.merged' },
  { key: 'closed', i18nKey: 'state.closed' },
  { key: 'all', i18nKey: 'detail.filterAll' },
];

const myMREmptyMessageKeyMap: Record<MyMRTabKey, string> = {
  mergeable: 'myMR.emptyMergeable',
  pendingApproval: 'myMR.emptyPendingApproval',
  approvalNeeded: 'myMR.emptyApprovalNeeded',
  rejected: 'myMR.emptyRejected',
};

export interface OrganizationMergeRequestsScreenProps {
  data: OrganizationMergeRequestsScreenData;
  actions: OrganizationMergeRequestsScreenActions;
}

export default function OrganizationMergeRequestsScreen({
  data,
  actions,
}: OrganizationMergeRequestsScreenProps) {
  const t = useTranslations('mr');
  const rangeOptions = MR_RANGE_KEYS.map((value) => ({
    label: t('myMR.months', { count: value === '1y' ? 12 : parseInt(value, 10) }),
    value,
  }));
  const [isExpanded, setIsExpanded] = useState(false);
  const [isRangeSelectOpen, setIsRangeSelectOpen] = useState(false);
  const [mergingMrId, setMergingMrId] = useState<number | null>(null);

  const tableActions = useMemo(
    () => createTableMRActions({
      onSelectRow: actions.onSelectMR,
      onSelectPipeline: actions.onSelectPipeline,
      onSelectJikirino: actions.onSelectJikirino,
    }),
    [actions],
  );

  const buttonTextMap: Record<MyMRTabKey, string> = {
    rejected: t('myMR.buttonRejected'),
    pendingApproval: t('myMR.buttonPendingApproval'),
    mergeable: t('myMR.buttonMergeable'),
    approvalNeeded: t('myMR.buttonApprovalNeeded'),
  };

  const handleMyMRButtonClick = async (id: number) => {
    if (mergingMrId !== null && data.myMRTab === 'mergeable') {
      return;
    }

    if (data.myMRTab === 'mergeable') {
      setMergingMrId(id);
    }

    try {
      await actions.onClickMyMRButton(id);
    } finally {
      if (data.myMRTab === 'mergeable') {
        setMergingMrId(null);
      }
    }
  };

  const renderTabContent = (tabKey: MyMRTabKey) => {
    const isLoading = tabKey === data.myMRTab && data.myMRLoading;
    const items = tabKey === data.myMRTab ? data.myMRList : [];

    if (isLoading) {
      return (
        <Flex justify="center" align="center" style={{ padding: '40px 0' }}>
          <Spin />
        </Flex>
      );
    }

    if (items.length === 0) {
      return (
        <Empty
          className={styles.myMREmptyState}
          image={(<RepositoryEmptyStateImage />)}
          description={t(myMREmptyMessageKeyMap[tabKey])}
        />
      );
    }

    const displayItems = isExpanded ? items : items.slice(0, 4);

    return (
      <ListMR
        items={displayItems}
        buttonText={buttonTextMap[tabKey]}
        buttonDisabledId={tabKey === 'mergeable' ? mergingMrId : null}
        onItemClick={actions.onSelectMR}
        onButtonClick={handleMyMRButtonClick}
      />
    );
  };

  const myMRTabItems = myMRTabDefs.map(({ key, i18nKey }) => ({
    key,
    label: (
      <Flex align="center" gap={4}>
        <span>{t(i18nKey)}</span>
        <TabCountBadge
          count={data.myMRCounts[key]}
          active={data.myMRTab === key}
        />
      </Flex>
    ),
    children: renderTabContent(key),
  }));

  const mrListTabItems = mrListTabDefs.map(({ key, i18nKey }) => ({
    key,
    label: (
      <Flex align="center" gap={4}>
        <span>{t(i18nKey)}</span>
        <TabCountBadge
          count={data.mrListCounts[key]}
          active={data.mrListTab === key}
        />
      </Flex>
    ),
  }));

  return (
    <div className={`${styles.container} content-1604-fixed`}>
      <Breadcrumb items={toAntdBreadcrumbItems([
          { label: data.breadcrumbLabel },
        ])} />

      <div className={styles.contentArea}>
        <section className={styles.myMRSection}>
          <div className={styles.sectionHeader}>
            <Title level={2} className={styles.pageTitle}>{data.pageTitle}</Title>
          </div>

          <div className={styles.myMRTabRow}>
            <Tabs
              activeKey={data.myMRTab}
              items={myMRTabItems}
              className={styles.flatTabs}
              onChange={(key) => {
                setIsExpanded(false);
                actions.onChangeMyMRTab(key as MyMRTabKey);
              }}
              tabBarExtraContent={{
                right: (
                  <div className={styles.rightSlot}>
                    <Select
                      value={data.range}
                      onChange={(value) => {
                        setIsExpanded(false);
                        actions.onChangeRange(value as MRRangeKey);
                      }}
                      options={rangeOptions}
                      className={styles.rangeSelect}
                      suffixIcon={isRangeSelectOpen ? <UpOutlined /> : <DownOutlined />}
                      onOpenChange={setIsRangeSelectOpen}
                    />
                    {data.myMRList.length > 4 && (
                      <Button
                        type="default"
                        icon={isExpanded ? <UpOutlined /> : <DownOutlined />}
                        iconPosition="end"
                        className={styles.expandToggleButton}
                        onClick={() => setIsExpanded((prev) => !prev)}
                      >
                        {isExpanded ? t('myMR.collapseAll') : t('myMR.viewAll')}
                      </Button>
                    )}
                  </div>
                ),
              }}
            />
          </div>
        </section>

        <section className={styles.mrListSection}>
          <div className={styles.mrListSurface}>
            <div className={styles.mrListHeader}>
              <div className={styles.mrListTabRow}>
                <Tabs
                  activeKey={data.mrListTab}
                  items={mrListTabItems}
                  className={styles.flatTabs}
                  onChange={(key) => actions.onChangeMRListTab(key as MRListTabKey)}
                  style={{ marginBottom: 0 }}
                />
                <Input.Search
                  placeholder={t('table.searchPlaceholder')}
                  style={{ width: 463 }}
                  allowClear
                  value={data.searchKeyword}
                  onChange={(event) => actions.onChangeSearchKeyword(event.target.value)}
                />
              </div>
            </div>

            <Spin spinning={data.mrListLoading}>
              <TempProgress_TableLoading
                percent={data.mrListEnrichPercent}
                active={data.mrListEnrichLoading}
              />
              <TableMR
                data={data.paginatedTableData}
                actions={tableActions}
                titleHighlightKeyword={data.searchKeyword}
                updatedAtSortOrder={data.updatedAtSortOrder}
                updatedAtSortActive={data.updatedAtSortActive}
                onToggleUpdatedAtSort={actions.onToggleUpdatedAtSort}
                filters={data.tableFilters}
                onFiltersChange={actions.onChangeTableFilters}
              />
              {data.mrListTotalCount > 0 && (
                <div className={styles.paginationWrap}>
                  <SolPagination
                    current={data.mrListPage}
                    pageSize={data.mrListPageSize}
                    total={data.mrListTotalCount}
                    onChange={actions.onChangeMRListPage}
                  />
                </div>
              )}
            </Spin>
          </div>
        </section>
      </div>
    </div>
  );
}
