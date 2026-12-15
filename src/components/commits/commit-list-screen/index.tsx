'use client';

import type { CSSProperties } from 'react';
import {
  useEffect,
  useMemo,
  useRef,
  useState } from 'react';
import { Button,
  Input,
  Select,
  Spin,
  Tag,
  theme,
  Breadcrumb,
} from 'antd';
import { DownOutlined, UpOutlined } from '@/components/common/icons';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { useTranslations } from 'next-intl';
import CommitList from '@/components/common/commit-list';
import type { CommitListScreenActions } from './actions';
import type { CommitListScreenData } from './types';
import styles from './commit-list-screen.module.css';

export interface CommitListScreenProps {
  data: CommitListScreenData;
  actions: CommitListScreenActions;
}

const AUTHOR_ALL_VALUE = '__all__';

type CommitListScreenStyleVars = CSSProperties & {
  '--commit-screen-gap'?: string;
  '--commit-screen-toolbar-gap'?: string;
  '--commit-screen-control-gap'?: string;
  '--commit-screen-filter-gap'?: string;
  '--commit-screen-top-padding'?: string;
  '--commit-screen-loading-padding'?: string;
  '--commit-screen-load-more-margin'?: string;
};

export default function CommitListScreen({ data, actions }: CommitListScreenProps) {
  const t = useTranslations('repository.commitPage.list');
  const tCommon = useTranslations('common');
  const { token } = theme.useToken();
  const [authorName, setAuthorName] = useState<string>(AUTHOR_ALL_VALUE);
  const [keyword, setKeyword] = useState('');
  const [isBranchSelectOpen, setIsBranchSelectOpen] = useState(false);
  const [isAuthorSelectOpen, setIsAuthorSelectOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMoreLockRef = useRef(false);
  const styleVars: CommitListScreenStyleVars = {
    '--commit-screen-gap': `${token.marginSM + token.marginXXS}px`,
    '--commit-screen-toolbar-gap': `${token.marginSM}px`,
    '--commit-screen-control-gap': `${token.marginXS}px`,
    '--commit-screen-filter-gap': `${token.marginXS}px`,
    '--commit-screen-top-padding': `${token.marginXS}px`,
    '--commit-screen-loading-padding': `${token.paddingXL * 2}px`,
    '--commit-screen-load-more-margin': `${token.margin}px`,
  };

  const authorOptions = useMemo(() => {
    const names = Array.from(new Set(data.items.map((item) => item.authorName).filter(Boolean)));
    return [
      { label: t('authorAll'), value: AUTHOR_ALL_VALUE },
      ...names.map((name) => ({ label: name, value: name })),
    ];
  }, [data.items, t]);

  const filteredItems = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    return data.items.filter((item) => {
      const matchesAuthor = authorName === AUTHOR_ALL_VALUE || item.authorName === authorName;
      if (!matchesAuthor) return false;

      if (!normalizedKeyword) return true;
      return (
        item.title.toLowerCase().includes(normalizedKeyword)
        || item.id.toLowerCase().includes(normalizedKeyword)
      );
    });
  }, [authorName, data.items, keyword]);

  const shouldAutoLoadMore = data.infinite.hasNextPage
    && !data.infinite.isInitialLoading
    && !data.infinite.isFetchingNextPage
    && !data.infinite.isLoadMoreError;
  const hasScopeFilters = Boolean(data.scope?.path || data.scope?.sha);

  useEffect(() => {
    if (!data.infinite.isFetchingNextPage) {
      loadMoreLockRef.current = false;
    }
  }, [data.infinite.isFetchingNextPage]);

  useEffect(() => {
    if (!shouldAutoLoadMore || !actions.onLoadMore) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (!entry?.isIntersecting || loadMoreLockRef.current) {
        return;
      }
      loadMoreLockRef.current = true;
      void actions.onLoadMore?.();
    }, { rootMargin: '240px 0px' });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [actions, shouldAutoLoadMore]);

  return (
    <div className={styles.screen} style={styleVars}>
      <div className={styles.toolbar}>
        <div className={styles.leftControls}>
          <Select
            value={data.selectedRefLabel ?? data.selectedBranch}
            options={data.branchOptions.map((branch) => ({ label: branch, value: branch }))}
            className={styles.branchSelect}
            suffixIcon={isBranchSelectOpen ? <UpOutlined /> : <DownOutlined />}
            onOpenChange={setIsBranchSelectOpen}
            onChange={(value) => {
              void actions.onChangeBranch?.(value);
            }}
          />
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems.map((item) => ({ label: item })))} />
        </div>

        <div className={styles.rightControls}>
          <Select
            value={authorName}
            options={authorOptions}
            className={styles.authorSelect}
            suffixIcon={isAuthorSelectOpen ? <UpOutlined /> : <DownOutlined />}
            onOpenChange={setIsAuthorSelectOpen}
            onChange={setAuthorName}
          />
          <Input.Search
            className={styles.searchInput}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder={t('searchPlaceholder')}
            allowClear
          />
        </div>
      </div>
      {hasScopeFilters ? (
        <div className={styles.scopeFilters}>
          {data.scope?.path ? (
            <Tag className={styles.scopeTag}>
              {t('scopePath')}: {data.scope.path}
            </Tag>
          ) : null}
          {data.scope?.sha ? (
            <Tag className={styles.scopeTag}>
              {t('scopeSha')}: {data.scope.sha}
            </Tag>
          ) : null}
          <Button
            size="small"
            type="text"
            onClick={() => {
              void actions.onClearScopeFilters?.();
            }}
          >
            {t('clearScope')}
          </Button>
        </div>
      ) : null}

      <div className={styles.card}>
        {data.infinite.isInitialLoading ? (
          <div className={styles.initialLoadingWrap}>
            <Spin />
          </div>
        ) : (
          <CommitList
            items={filteredItems}
            actions={{
              onViewFiles: actions.onOpenCommitFiles,
              onSelectCommit: actions.onSelectCommit,
            }}
            emptyMessage={t('emptyMessage')}
            emptyClassName='page-empty-state'
            useUnifiedAvatar
          />
        )}
        {data.infinite.isLoadMoreError ? (
          <div className={styles.loadMoreWrap}>
            <Button onClick={() => { void actions.onLoadMore?.(); }}>
              {tCommon('retry')}
            </Button>
          </div>
        ) : null}
        {data.infinite.isFetchingNextPage ? (
          <div className={styles.loadMoreWrap}>
            <Spin size="small" />
          </div>
        ) : null}
        {data.infinite.hasNextPage ? (
          <div ref={sentinelRef} className={styles.loadMoreSentinel} aria-hidden />
        ) : null}
      </div>
    </div>
  );
}
