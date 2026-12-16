'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  MoreOutlined,
  PlusOutlined,
} from '@/components/common/icons';
import {
  Button,
  Dropdown,
  Empty,
  Input,
  Skeleton,
  Space,
  Table,
  Typography,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { MenuProps } from 'antd';
import { useTranslations } from 'next-intl';
import BranchCreateModal from '@/components/common/branch-create-modal';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import ProfileAvatar from '@/components/common/profile-avatar';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import MergeRequestStatusTag from '@/components/common/shi-tag/mr-status';
import CommonStatusTag from '@/components/common/shi-tag/status';
import { BasicModal } from '@/components/layout';
import {
  createTableMultiFilterDropdown,
  renderTableFilterIcon,
} from '@/components/common/table-filter-dropdown';
import { getRelativeTime } from '@/lib/utils/date';
import type { BranchesScreenActions } from './actions';
import type { BranchItem, BranchesScreenData } from './types';
import styles from './branches-screen.module.css';

const { Text } = Typography;

export interface BranchesScreenProps {
  data: BranchesScreenData;
  actions: BranchesScreenActions;
}

export default function BranchesScreen({ data, actions }: BranchesScreenProps) {
  const t = useTranslations('repository.branchPage.list');
  const tCommon = useTranslations('common');
  const [messageApi, contextHolder] = message.useMessage();
  const [items, setItems] = useState<BranchItem[]>(data.items);
  const [keyword, setKeyword] = useState('');

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BranchItem | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  useEffect(() => {
    setItems(data.items);
  }, [data.items]);

  const filteredItems = useMemo(() => {
    const normalized = keyword.trim().toLowerCase();
    if (!normalized) return items;

    return items.filter((item) => {
      return (
        item.name.toLowerCase().includes(normalized)
        || item.commitTitle.toLowerCase().includes(normalized)
        || item.authorName.toLowerCase().includes(normalized)
      );
    });
  }, [items, keyword]);

  const authorFilterOptions = useMemo(
    () => Array.from(
      new Set(items.map((item) => item.authorName?.trim()).filter(Boolean) as string[]),
    ).map((authorName) => ({
      label: authorName,
      value: authorName,
    })),
    [items],
  );

  const closeDeleteModal = () => {
    setDeleteTarget(null);
    setDeleteConfirmName('');
  };

  const handleDeleteBranch = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);

    try {
      await actions.onDeleteBranch(deleteTarget.name);
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      messageApi.success(t('deleteSuccess', { name: deleteTarget.name }));
      closeDeleteModal();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('deleteFailed');
      messageApi.error(errorMessage);
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const renderRowMenu = (item: BranchItem): MenuProps => ({
    items: [
      {
        key: 'delete',
        danger: true,
        disabled: !item.canDelete,
        label: item.canDelete ? t('menuDelete') : t('menuDeleteDisabled'),
      },
    ],
    onClick: ({ key }) => {
      if (key === 'delete' && item.canDelete) {
        setDeleteTarget(item);
      }
    },
  });

  const columns: ColumnsType<BranchItem> = [
    {
      title: t('columns.branchName'),
      dataIndex: 'name',
      key: 'name',
      width: 320,
      render: (_value, record) => {
        return (
          <div className={styles.branchCell}>
            <button
              type="button"
              className={styles.branchNameButton}
              onClick={() => actions.onSelectBranch(record.name)}
            >
              <span className={styles.branchNameText} title={record.name}>
                {record.name || '-'}
              </span>
            </button>
            <Space size={6} wrap>
              {record.isDefault ? (
                <CommonStatusTag bordered={false} tone="info" label={t('default')} />
              ) : null}
              {record.isProtected ? (
                <CommonStatusTag bordered={false} tone="success" label={t('protected')} />
              ) : null}
            </Space>
          </div>
        );
      },
    },
    {
      title: t('columns.commitId'),
      dataIndex: 'commitShortId',
      key: 'commitShortId',
      width: 120,
      render: (value: string) => (
        <ShiTagLabel
          type="commit"
          value={value || '-'}
          className={styles.shaLabel}
        />
      ),
    },
    {
      title: t('columns.commitTitle'),
      dataIndex: 'commitTitle',
      key: 'commitTitle',
      ellipsis: true,
      width: 300,
      render: (value: string) => <span className={styles.commitTitle}>{value || '-'}</span>,
    },
    {
      title: t('columns.lastUpdated'),
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 140,
      render: (value: string) => getRelativeTime(value ?? '', tCommon),
    },
    {
      title: t('columns.commitAuthor'),
      dataIndex: 'authorName',
      key: 'authorName',
      width: 150,
      filterDropdown: createTableMultiFilterDropdown({
        options: authorFilterOptions,
        resetLabel: t('filterReset'),
        doneLabel: t('filterDone'),
      }),
      filterIcon: renderTableFilterIcon,
      filterMultiple: true,
      onFilter: (value, record) => record.authorName === String(value),
      render: (value: string, record) => {
        return (
          <div className={styles.authorCell}>
            {record.authorAvatarLoading ? (
              <Skeleton.Avatar
                active
                size={24}
                shape='circle'
              />
            ) : (
              <ProfileAvatar name={value} avatarSrc={record.authorAvatarUrl} size={24} />
            )}
            <Text className={styles.authorName} ellipsis={{ tooltip: value || '-' }}>
              {value || '-'}
            </Text>
          </div>
        );
      },
    },
    {
      title: '',
      key: 'mrAction',
      width: 120,
      render: (_value, record) => {
        if (data.isMrStatusLoading) {
          return (
            <Button
              type="default"
              size="small"
              loading
              disabled
            >
              {t('createMr')}
            </Button>
          );
        }

        if (record.mrStatus === 'none') {
          return (
            <Button
              type="default"
              size="small"
              onClick={() => actions.onOpenCreateMr(record.name)}
            >
              {t('createMr')}
            </Button>
          );
        }

        return (
          <MergeRequestStatusTag status={record.mrStatus} bordered={false} />
        );
      },
    },
    {
      title: '',
      key: 'actions',
      width: 56,
      render: (_value, record) => (
        <Dropdown menu={renderRowMenu(record)} trigger={['click']}>
          <Button
            type="default"
            size="small"
            icon={<MoreOutlined />}
            aria-label={t('actionsAriaLabel', { name: record.name })}
          />
        </Dropdown>
      ),
    },
  ];

  const canDelete = Boolean(deleteTarget && deleteTarget.canDelete);
  const isDeleteConfirmMatched = deleteTarget ? deleteConfirmName.trim() === deleteTarget.name : false;

  return (
    <div className={styles.screen}>
      {contextHolder}

      <div className={styles.toolbar}>
        <Input.Search
          className={styles.searchInput}
          placeholder={t('searchPlaceholder')}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          allowClear
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalOpen(true)}
        >
          {t('create')}
        </Button>
      </div>

      <div className={styles.tableWrap}>
        <Table<BranchItem>
          rowKey="id"
          dataSource={filteredItems}
          columns={columns}
          loading={data.isBranchListLoading}
          size="medium"
          locale={{
            emptyText: data.isBranchListLoading ? null : (
              <div className='page-empty-state'>
                <Empty image={(<RepositoryEmptyStateImage />)} description={t('empty')} />
              </div>
            ),
          }}
          pagination={false}
        />
      </div>

      <BranchCreateModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={actions.onCreateBranch}
        sourceBranchOptions={data.sourceBranchOptions}
        messageApi={messageApi}
      />

      <BasicModal
        title={t('deleteModal.title')}
        open={Boolean(deleteTarget)}
        onCancel={closeDeleteModal}
        footer={[
          <BasicModal.CancelButton key='cancel' onClick={closeDeleteModal}>
            {t('deleteModal.cancel')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton
            key='ok'
            danger
            disabled={!canDelete || !isDeleteConfirmMatched}
            loading={deleteSubmitting}
            onClick={() => {
              void handleDeleteBranch();
            }}
          >
            {t('deleteModal.ok')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        {deleteTarget ? (
          <div className={styles.deleteModalBody}>
            <p className={styles.modalDescription}>
              {t('deleteModal.description')}
            </p>
            <div className={styles.deleteTargetName}>{t('deleteModal.targetLabel')}</div>
            <Input disabled value={deleteTarget.name} className={styles.deleteTargetInput} />
            <Input
              value={deleteConfirmName}
              onChange={(event) => setDeleteConfirmName(event.target.value)}
              placeholder={deleteTarget.name}
            />
          </div>
        ) : null}
      </BasicModal>
    </div>
  );
}
