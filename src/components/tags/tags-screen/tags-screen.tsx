'use client';

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import {
  DownOutlined,
  MoreOutlined,
  PlusOutlined,
  UpOutlined,
} from '@/components/common/icons';
import {
  Button,
  Divider,
  Dropdown,
  Empty,
  Flex,
  Input,
  Listy,
  message,
  Select,
  Space,
  theme,
  Typography,
} from 'antd';
import type { MenuProps } from 'antd';
import { useTranslations } from 'next-intl';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import TagCreateModal from '@/components/common/tag-create-modal';
import { BasicModal } from '@/components/layout';
import type { TagsScreenActions } from './actions';
import type { TagItem, TagSortOption, TagsScreenData } from './types';
import styles from './tags-screen.module.css';

const parseYmdDate = (value: string) => {
  const normalized = value.replace(/\./g, '-');
  const timestamp = Date.parse(normalized);
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const parseVersionParts = (tagName: string): number[] | null => {
  const matched = tagName.trim().match(/^v?(\d+(?:\.\d+)*)$/i);
  if (!matched) return null;
  return matched[1].split('.').map((part) => Number(part));
};

const compareVersionDesc = (leftName: string, rightName: string) => {
  const left = parseVersionParts(leftName);
  const right = parseVersionParts(rightName);

  if (!left && !right) return rightName.localeCompare(leftName);
  if (!left) return 1;
  if (!right) return -1;

  const maxLength = Math.max(left.length, right.length);
  for (let i = 0; i < maxLength; i += 1) {
    const leftPart = left[i] ?? 0;
    const rightPart = right[i] ?? 0;
    if (leftPart !== rightPart) return rightPart - leftPart;
  }

  return 0;
};

const parseDateTimestamp = (value?: string) => {
  if (!value) return 0;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

export interface TagsScreenProps {
  data: TagsScreenData;
  actions: TagsScreenActions;
}

export default function TagsScreen({ data, actions }: TagsScreenProps) {
  const t = useTranslations('repository.tagPage.list');
  const { token } = theme.useToken();
  const [messageApi, contextHolder] = message.useMessage();
  const [items, setItems] = useState<TagItem[]>(data.items);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sortOption, setSortOption] = useState<TagSortOption>('updated_desc');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [isSortSelectOpen, setIsSortSelectOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TagItem | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);

  const sortOptions: Array<{ value: TagSortOption; label: string }> = useMemo(() => [
    { value: 'updated_desc', label: t('sort.updatedDesc') },
    { value: 'name_asc', label: t('sort.nameAsc') },
    { value: 'version_desc', label: t('sort.versionDesc') },
  ], [t]);

  useEffect(() => {
    setItems(data.items);
  }, [data.items]);

  const filteredItems = useMemo(() => {
    const normalizedKeyword = searchKeyword.trim().toLowerCase();

    const searched = !normalizedKeyword
      ? items
      : items.filter((item) => item.name.toLowerCase().includes(normalizedKeyword));

    const sorted = [...searched];
    if (sortOption === 'updated_desc') {
      sorted.sort((a, b) => {
        const aDate = parseDateTimestamp(a.committedDate) || parseYmdDate(a.createdAt);
        const bDate = parseDateTimestamp(b.committedDate) || parseYmdDate(b.createdAt);
        return bDate - aDate;
      });
    } else if (sortOption === 'name_asc') {
      sorted.sort((a, b) => (a.description || '').localeCompare(b.description || ''));
    } else {
      sorted.sort((a, b) => compareVersionDesc(a.name, b.name));
    }

    return sorted;
  }, [items, searchKeyword, sortOption]);

  const listContainerStyle = useMemo<CSSProperties>(() => ({
    background: 'transparent',
    border: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
    borderRadius: token.borderRadiusLG,
  }), [token]);

  const rowMetaSplit = useMemo(() => (
    <Divider
      orientation="vertical"
      style={{
        borderColor: token.colorSplit,
        margin: 0,
      }}
    />
  ), [token]);

  const handleDeleteTag = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);

    try {
      await actions.onDeleteTag(deleteTarget.name);
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      messageApi.success(t('deleteSuccess', { name: deleteTarget.name }));
      setDeleteTarget(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('deleteFailed');
      messageApi.error(errorMessage);
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const renderTagMenu = (item: TagItem): MenuProps => ({
    items: [
      {
        key: 'delete',
        danger: true,
        label: t('menuDelete'),
      },
    ],
    onClick: ({ key }) => {
      if (key === 'delete') setDeleteTarget(item);
    },
  });

  const handleSelectItem = (item: TagItem) => {
    actions.onSelectTag(item.name);
  };

  const handleSelectItemByKeyboard = (
    event: KeyboardEvent<HTMLDivElement>,
    item: TagItem,
  ) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    handleSelectItem(item);
  };

  const getRowStyle = (itemId: string, index: number): CSSProperties => ({
    borderBlockStart: index ? `${token.lineWidth}px ${token.lineType} ${token.colorSplit}` : undefined,
    background: hoveredItemId === itemId ? token.controlItemBgHover : 'transparent',
    cursor: 'pointer',
    paddingBlock: token.paddingSM,
    paddingInline: token.paddingLG,
    transition: `background-color ${token.motionDurationMid}`,
  });

  return (
    <div className={styles.screen}>
      {contextHolder}

      <Flex className={styles.content} vertical gap={token.margin}>
        <Flex className={styles.toolbar} gap={token.marginXS} wrap="wrap" justify="flex-end">
          <Input.Search
            placeholder={t('searchPlaceholder')}
            value={searchKeyword}
            onChange={(event) => setSearchKeyword(event.target.value)}
            className={styles.searchInput}
            allowClear
          />
          <Select
            value={sortOption}
            options={sortOptions}
            onChange={setSortOption}
            className={styles.sortSelect}
            suffix={isSortSelectOpen ? <UpOutlined /> : <DownOutlined />}
            onOpenChange={setIsSortSelectOpen}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalOpen(true)}
          >
            {t('create')}
          </Button>
        </Flex>

        <div className={styles.listContainer} style={listContainerStyle}>
          {filteredItems.length === 0 ? (
            <div className='page-empty-state'>
              <Empty image={(<RepositoryEmptyStateImage />)} description={t('empty')} />
            </div>
          ) : (
            <Listy
              items={filteredItems}
              rowKey="id"
              rowHoverable={false}
              styles={{ item: { padding: 0, borderBottom: 0 } }}
              itemRender={(item, index) => (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectItem(item)}
                  onKeyDown={(event) => handleSelectItemByKeyboard(event, item)}
                  onMouseEnter={() => setHoveredItemId(item.id)}
                  onMouseLeave={() => setHoveredItemId((current) => (
                    current === item.id ? null : current
                  ))}
                  style={getRowStyle(item.id, index)}
                >
                  <Flex
                    align="center"
                    gap={token.marginSM}
                    justify="space-between"
                    wrap="wrap"
                    style={{ width: '100%' }}
                  >
                    <Flex className={styles.rowText} vertical gap={token.marginXXS}>
                      <Typography.Text
                        strong
                        ellipsis={{ tooltip: item.name }}
                        style={{ color: token.colorText }}
                      >
                        {item.name}
                      </Typography.Text>
                      <Typography.Text
                        className={styles.rowDescription}
                        ellipsis={{ tooltip: item.description || t('noDescription') }}
                        type="secondary"
                      >
                        {item.description || t('noDescription')}
                      </Typography.Text>
                    </Flex>

                    <Flex align="center" gap={token.marginSM} wrap="wrap">
                      <Space
                        className={styles.rowMeta}
                        size={token.marginXS}
                        separator={rowMetaSplit}
                      >
                        <Typography.Text className={styles.metaText} type="secondary">
                          {item.createdAt}
                        </Typography.Text>
                        <ShiTagLabel
                          type="commit"
                          value={item.targetSha}
                          className={styles.shaLabel}
                        />
                      </Space>

                      <Dropdown menu={renderTagMenu(item)} trigger={['click']}>
                        <Button
                          type="default"
                          shape="circle"
                          icon={<MoreOutlined />}
                          onClick={(event) => {
                            event.stopPropagation();
                          }}
                        />
                      </Dropdown>
                    </Flex>
                  </Flex>
                </div>
              )}
            />
          )}
        </div>
      </Flex>

      <TagCreateModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={actions.onCreateTag}
        branchOptions={data.branchOptions}
        commitOptions={data.commitOptions}
        messageApi={messageApi}
      />

      <BasicModal
        title={t('deleteModal.title')}
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        footer={(
          <>
            <BasicModal.CancelButton onClick={() => setDeleteTarget(null)} disabled={deleteSubmitting}>
              {t('deleteModal.cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton
              onClick={() => {
                void handleDeleteTag();
              }}
              loading={deleteSubmitting}
            >
              {t('deleteModal.ok')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        <Typography.Text type="secondary">
          {t('deleteModal.body', { name: deleteTarget?.name ?? '' })}
        </Typography.Text>
      </BasicModal>
    </div>
  );
}
