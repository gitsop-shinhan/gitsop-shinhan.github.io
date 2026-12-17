'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState } from 'react';
import type { CSSProperties } from 'react';
import { useRouter,
  usePathname,
  useSearchParams } from 'next/navigation';
import {
  Button,
  Flex,
  Spin,
  theme,
  Typography,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import type { DataNode, EventDataNode } from 'antd/es/tree';
import {
  type RepoTopTabItem,
  type RepoTopTabKey,
} from './_components/RepoTopTabs';
import RepoTopTabs from './_components/RepoTopTabs';
import { AppIcon } from '@/components/common/icons';
import ShiListElementStar from '@/components/common/shi-list-element-star';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import ShiIcon_Git from '@/components/common/shi-icon/git';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { App } from 'antd';
import { getApiClient, getGitProjectsProjectIdRepositoryBranches } from '@/services/apis';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';
import { copyToClipboard } from '@/lib/utils/clipboard';
import { resolvePreferredRepositoryBranch } from '@/lib/utils/repository-branch';
import { isRepositorySubCodePlaceholder } from '@/lib/utils/repository-path';
import { buildRepositoryBlobHref } from '@/lib/utils/repository-file-route';
import { useFavorites } from '@/hooks/useFavorites';
import { useUserRole } from '@/hooks/useUserRole';
import { useRepoParams } from '@/hooks/useRepoParams';
import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import { useFilePathContext } from '@/hooks/useFilePathContext';
import {
  MR_DETAIL_TAB_QUERY_KEY,
  normalizeMrDetailTab,
} from '@/lib/merge-requests/mr-detail-tab';
import { frontendExpandedPaths, frontendId } from '@/demo/frontend-repository';
import { useRepositoryTree } from '@/hooks/useRepositoryTree';
import FileTreeSidebar from '@/components/common/file-tree-sidebar';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import { MergeRequestTitleContext } from '@/components/merge-requests/mr-detail-screen/breadcrumb-context';
import { TreeCollapseProvider } from './tree-collapse-context';
import styles from './layout.module.css';

type ExtendedAliasToken = ReturnType<typeof theme.useToken>['token'] & {
  colorBorderSecondary?: string;
  controlHeightSM?: number;
  controlItemBgHover?: string;
  fontSizeHeading4?: number;
  lineHeightHeading4?: number | string;
};

type RepoLayoutStyleVars = CSSProperties & Record<
  | '--repo-tree-header-button-bg'
  | '--repo-tree-header-button-color'
  | '--repo-tree-header-button-border'
  | '--repo-tree-header-button-hover-bg'
  | '--repo-tree-header-button-hover-border'
  | '--repo-tree-header-button-radius'
  | '--repo-tree-header-button-size'
  | '--repo-tree-header-icon-color'
  | '--repo-tree-header-icon-size'
  | '--repo-tree-header-title-color'
  | '--repo-tree-header-title-font-size'
  | '--repo-tree-header-title-line-height',
  string
>;

type ButtonComponentTokens = {
  defaultBg?: string;
  defaultColor?: string;
  defaultBorderColor?: string;
  defaultHoverBg?: string;
  defaultHoverBorderColor?: string;
};

export default function RepoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname().replace(/\/$/, '');
  const searchParams = useSearchParams();
  const {
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId,
    isProjectIdResolving,
    basePath,
  } = useRepoParams();
  const { isFavorited, toggleFavorite } = useFavorites();
  const { isManager } = useUserRole();
  const { resolvedThemeMode } = useThemeOverride();
  const tRepo = useTranslations('repository');
  const tGroups = useTranslations('groups');
  const { message } = App.useApp();
  const { token } = theme.useToken();
  const extendedToken = token as ExtendedAliasToken;

  const branchParam = searchParams.get('branch');
  const normalizedBranchParam = branchParam?.trim();
  const shouldResolveDefaultBranch = !normalizedBranchParam;
  const [mrTitle, setMrTitle] = useState('');
  const isMergeRequestDetailRoute = /\/merge-requests\/[^/]+\/?$/.test(pathname)
    && !pathname.endsWith('/merge-requests/new');
  const isCommitDetailRoute = /\/commits\/[^/]+\/?$/.test(pathname);
  const activeMrDetailTab = normalizeMrDetailTab(searchParams.get(MR_DETAIL_TAB_QUERY_KEY));
  const isMergeRequestDetailChangesTabRoute = isMergeRequestDetailRoute && activeMrDetailTab === 'changes';
  const shouldUseFlexibleWidth = isMergeRequestDetailChangesTabRoute || isCommitDetailRoute;
  const pageWidthClassName = shouldUseFlexibleWidth ? 'content-flexible' : 'content-1604-fixed';
  const isMrCommitList = isMergeRequestDetailRoute && activeMrDetailTab === 'commits';
  const projectIdLabel = projectId > 0 ? `Git Project ID: ${projectId}` : 'Git Project ID: -';

  const { data: branchListData, isLoading: isBranchListLoading } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'repositoryBranches', projectId),
    queryFn: () =>
      getGitProjectsProjectIdRepositoryBranches(getApiClient(), {
        pathParams: { projectId },
      }),
    enabled: projectId > 0 && shouldResolveDefaultBranch,
  });

  const resolvedDefaultBranch = useMemo(() => {
    return resolvePreferredRepositoryBranch({
      searchBranch: branchParam,
      branches: branchListData?.result?.branches ?? [],
    });
  }, [branchParam, branchListData?.result?.branches]);

  const isMrPage = pathname.includes('/merge-requests');
  useEffect(() => {
    if (shouldResolveDefaultBranch && !isBranchListLoading && branchListData && !isMrPage) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('projectId');
      params.delete('prjId');
      params.set('branch', resolvedDefaultBranch);
      router.replace(`${pathname}?${params.toString()}`);
    }
  }, [shouldResolveDefaultBranch, isBranchListLoading, branchListData, resolvedDefaultBranch, searchParams, pathname, router, isMrPage]);

  const currentBranch = normalizedBranchParam || resolvedDefaultBranch;
  const { currentPath, currentSha, isBlobPage, buildQuery } = useFilePathContext();

  const [userExpandedKeys, setUserExpandedKeys] = useState<React.Key[]>([]);
  const [userCollapsedKeys, setUserCollapsedKeys] = useState<Set<React.Key>>(new Set());
  const [isTreeCollapsed, setIsTreeCollapsed] = useState(false);
  const toggleTreeCollapse = useCallback(() => setIsTreeCollapsed((prev) => !prev), []);
  const treeCollapseValue = useMemo(
    () => ({ isTreeCollapsed, toggleTreeCollapse }),
    [isTreeCollapsed, toggleTreeCollapse],
  );
  const buttonComponentTokens: ButtonComponentTokens = resolvedThemeMode === 'dark'
    ? darkFigmaTokens.components.Button
    : lightFigmaTokens.components.Button;
  const treeHeaderButtonSize = 36;
  const treeSidebarStyleVars = useMemo<RepoLayoutStyleVars>(() => ({
    '--repo-tree-header-button-bg': buttonComponentTokens.defaultBg ?? token.colorBgContainer,
    '--repo-tree-header-button-color': buttonComponentTokens.defaultColor ?? token.colorText,
    '--repo-tree-header-button-border': buttonComponentTokens.defaultBorderColor
      ?? extendedToken.colorBorderSecondary
      ?? token.colorBorder,
    '--repo-tree-header-button-hover-bg': buttonComponentTokens.defaultHoverBg
      ?? extendedToken.controlItemBgHover
      ?? token.colorFillAlter,
    '--repo-tree-header-button-hover-border': buttonComponentTokens.defaultHoverBorderColor
      ?? token.colorPrimary,
    '--repo-tree-header-button-radius': `${treeHeaderButtonSize / 2}px`,
    '--repo-tree-header-button-size': `${treeHeaderButtonSize}px`,
    '--repo-tree-header-icon-color': token.colorText,
    '--repo-tree-header-icon-size': `${token.fontSizeLG}px`,
    '--repo-tree-header-title-color': token.colorText,
    '--repo-tree-header-title-font-size': `${extendedToken.fontSizeHeading4 ?? token.fontSizeLG}px`,
    '--repo-tree-header-title-line-height': `${extendedToken.lineHeightHeading4 ?? 1.4}`,
  }), [buttonComponentTokens, extendedToken, token, treeHeaderButtonSize]);

  const {
    treeData,
    isLoading: isRootLoading,
    isFetching: isRootFetching,
    loadDirectory,
  } = useRepositoryTree({ projectId, branchName: currentBranch, sha: currentSha });

  const sidebarTree = useMemo<DataNode[]>(() => (
    treeData.length ? [{ key: '/', title: repoCode, children: treeData }] : []
  ), [repoCode, treeData]);

  const selectedKeys = useMemo<React.Key[]>(() => {
    if (!currentPath) return [];
    return [currentPath];
  }, [currentPath]);

  const pathExpandedKeys = useMemo<React.Key[]>(() => {
    if (!currentPath) return projectId === frontendId ? frontendExpandedPaths : [];
    const segments = currentPath.split('/');
    const keys: string[] = [];

    for (let index = 1; index < segments.length; index += 1) {
      keys.push(segments.slice(0, index).join('/'));
    }

    if (!isBlobPage && currentPath) {
      keys.push(currentPath);
    }

    return keys;
  }, [currentPath, isBlobPage, projectId]);

  useEffect(() => {
    setUserExpandedKeys([]);
    setUserCollapsedKeys(new Set());
  }, [currentPath, projectId]);

  useEffect(() => {
    pathExpandedKeys.forEach((key) => {
      void loadDirectory(String(key), { force: false });
    });
  }, [pathExpandedKeys, loadDirectory]);

  const expandedKeys = useMemo<React.Key[]>(() => {
    const merged = new Set(['/', ...pathExpandedKeys, ...userExpandedKeys]);
    for (const key of userCollapsedKeys) {
      merged.delete(key);
    }
    return Array.from(merged);
  }, [pathExpandedKeys, userExpandedKeys, userCollapsedKeys]);

  const handleExpand = useCallback(
    (
      keys: React.Key[],
      info: { node: EventDataNode<DataNode>; expanded: boolean },
    ) => {
      setUserExpandedKeys(keys);
      if (!info.expanded) {
        setUserCollapsedKeys((prev) => new Set([...prev, info.node.key]));
        return;
      }

      setUserCollapsedKeys((prev) => {
        const next = new Set(prev);
        next.delete(info.node.key);
        return next;
      });

      if (!info.node.isLeaf && info.node.key !== '/') {
        loadDirectory(info.node.key as string, { force: true });
      }
    },
    [loadDirectory],
  );

  const handleTreeSelect = useCallback(
    (nextSelectedKeys: React.Key[]) => {
      const key = nextSelectedKeys[0] as string;
      if (!key) return;

      const findNode = (nodes: DataNode[]): DataNode | undefined => {
        for (const node of nodes) {
          if (node.key === key) return node;
          if (node.children) {
            const found = findNode(node.children);
            if (found) return found;
          }
        }
        return undefined;
      };

      const node = findNode(treeData);
      const isLeaf = node?.isLeaf ?? false;

      if (!isLeaf) {
        router.push(`${basePath}${buildQuery(key === '/' ? '' : key)}`);
        return;
      }

      router.push(
        buildRepositoryBlobHref({
          basePath,
          branchName: currentBranch,
          filePath: key,
          queryString: buildQuery(),
        }),
      );
    },
    [treeData, currentBranch, basePath, buildQuery, router],
  );

  const getActiveTab = () => {
    if (pathname.includes('/merge-requests')) return 'merge-requests';
    if (pathname.includes('/pipelines') || pathname.includes('/pipeline')) return 'pipelines';
    if (pathname.includes('/commits')) return 'commits';
    if (pathname.includes('/branches')) return 'branches';
    if (pathname.includes('/git-graph')) return 'git-graph';
    if (pathname.includes('/tags')) return 'tags';
    if (pathname.includes('/security') || pathname.includes('/securities')) return 'security';
    if (pathname.includes('/settings')) return 'settings';
    return 'files';
  };

  const activeTab = getActiveTab();
  const visibleActiveTab = activeTab === 'settings' && !isManager ? 'files' : activeTab;
  const isTreeLoading = isProjectIdResolving || isRootLoading;
  const isFavoriteActive = isFavorited(projectId);

  useEffect(() => {
    if (isManager || activeTab !== 'settings') {
      return;
    }

    const queryParams = new URLSearchParams(searchParams.toString());
    queryParams.delete('projectId');
    queryParams.delete('prjId');
    if (currentBranch) {
      queryParams.set('branch', currentBranch);
    }

    const nextQuery = queryParams.toString();
    router.replace(`${basePath}${nextQuery ? `?${nextQuery}` : ''}`);
  }, [activeTab, basePath, currentBranch, isManager, router, searchParams]);

  const tabItems = useMemo<RepoTopTabItem[]>(() => {
    const items: RepoTopTabItem[] = [
      { key: 'files', label: tRepo('ui.tabLabels.files') },
      { key: 'merge-requests', label: tRepo('ui.tabLabels.mergeRequests') },
      { key: 'pipelines', label: tRepo('ui.tabLabels.pipelines') },
      { key: 'commits', label: tRepo('ui.tabLabels.commits') },
      { key: 'branches', label: tRepo('ui.tabLabels.branches') },
      { key: 'git-graph', label: tRepo('ui.tabLabels.gitGraph') },
      { key: 'tags', label: tRepo('ui.tabLabels.tags') },
      { key: 'security', label: tRepo('ui.tabLabels.security') },
    ];

    if (isManager) {
      items.push({ key: 'settings', label: tRepo('ui.tabLabels.settings') });
    }

    return items;
  }, [isManager, tRepo]);

  const handleTabChange = (key: RepoTopTabKey) => {
    if (key === 'files') {
      if (isMergeRequestDetailRoute) {
        const nextQuery = new URLSearchParams();
        if (currentBranch) {
          nextQuery.set('branch', currentBranch);
        }
        const queryString = nextQuery.toString();
        router.push(`${basePath}${queryString ? `?${queryString}` : ''}`);
      } else {
        router.push(`${basePath}${buildQuery()}`);
      }
      return;
    }

    const queryParams = new URLSearchParams(searchParams.toString());
    queryParams.delete('projectId');
    queryParams.delete('prjId');

    if (searchParams.has('tag')) {
      queryParams.delete('tag');
      queryParams.delete('sha');
    }

    queryParams.delete('targetBranch');
    for (const param of ['requestId', 'mrInfoSeq', 'mrinfoseq', MR_DETAIL_TAB_QUERY_KEY, 'section']) {
      queryParams.delete(param);
    }
    const queryString = queryParams.toString();
    const query = queryString ? `?${queryString}` : '';
    const nextKey = key === 'security' ? 'securities' : key;

    router.push(`${basePath}/${nextKey}${query}`);
  };

  const hasSubGroup = !isRepositorySubCodePlaceholder(subCode);
  const handleProjectIdCopy = useCallback(async () => {
    if (projectId <= 0) {
      return;
    }

    const ok = await copyToClipboard(String(projectId));
    if (ok) {
      message.success(tRepo('projectIdCopied'));
    } else {
      message.error(tRepo('pathCopyFailed'));
    }
  }, [message, projectId, tRepo]);
  const breadcrumbItems: BreadcrumbItemInput[] = [
    {
      label: tGroups('title'),
      href: `/og/${organizationCode}/groups`,
    },
    {
      label: repoCode,
      href: isMergeRequestDetailRoute ? basePath : undefined,
    },
  ];
  if (isMergeRequestDetailRoute && mrTitle) breadcrumbItems.push({ label: mrTitle });

  if (shouldResolveDefaultBranch && isBranchListLoading) {
    return (
      <Flex justify="center" align="center" style={{ padding: '80px 0' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return (
    <div className={styles.pageShell}>
      <div className={`${styles.pageContainer} ${pageWidthClassName} ${isMrCommitList ? styles.mrCommitList : ''}`}>
      <Breadcrumb items={toAntdBreadcrumbItems(breadcrumbItems)} />

      {!isMergeRequestDetailRoute ? (
        <div className={styles.repoHeader}>
          <div className={styles.repoTitleSection}>
            <ShiIcon_Git variant='repository' />
            <div className={styles.repoNameGroup}>
              <Typography.Title level={4} className={styles.repoName}>
                {repoCode}
              </Typography.Title>
              <ShiTagLabel
                type='projectid'
                value={projectIdLabel}
                showIcon={false}
                onClick={projectId > 0 ? handleProjectIdCopy : undefined}
              />
            </div>
          </div>
          <Button
            className={styles.favoriteBtn}
            icon={(
              <ShiListElementStar
                active={isFavoriteActive}
                size={token.fontSizeLG}
                inactiveColor={token.colorTextSecondary}
                activeColor={token.colorPrimary}
              />
            )}
            onClick={(event) => {
              toggleFavorite(event, {
                id: projectId,
                name: repoCode,
                parentGroupNm: mainCode,
                groupNm: hasSubGroup ? subCode : '',
                createdAt: '',
                lastActivityAt: '',
                starCount: 0,
              });
            }}
          >
            {tRepo('favorites')}
          </Button>
        </div>
      ) : null}

        <div className={styles.tabAndBody}>
          <RepoTopTabs
            activeKey={visibleActiveTab}
            items={tabItems}
            onTabClick={handleTabChange}
          />

          {!isCommitDetailRoute ? (
            <div className={styles.bodyFiles} data-tab={activeTab}>
              {activeTab === 'files' && !isTreeCollapsed && (
                <div className={styles.treeSidebar} style={treeSidebarStyleVars}>
                  <div className={styles.treeHeader}>
                    <Typography.Title level={4} className={styles.treeHeaderTitle}>
                      {tRepo('ui.filesLabel')}
                    </Typography.Title>
                    <button
                      type="button"
                      className={styles.treeHeaderBtn}
                      onClick={toggleTreeCollapse}
                    >
                      <AppIcon
                        name='ShiIconPanelLeft'
                        aria-hidden='true'
                        className={styles.treeHeaderIcon}
                      />
                    </button>
                  </div>

                  <div
                    style={
                      isRootFetching && !isRootLoading
                        ? { opacity: 0.5, transition: 'opacity 0.2s' }
                        : undefined
                    }
                  >
                    {isTreeLoading ? (
                      <Flex justify="center" style={{ padding: '20px 0' }}>
                        <Spin size="small" />
                      </Flex>
                    ) : (
                      <FileTreeSidebar
                        treeData={sidebarTree}
                        selectedKeys={selectedKeys}
                        expandedKeys={expandedKeys}
                        onExpand={handleExpand}
                        onSelect={handleTreeSelect}
                      />
                    )}
                  </div>
                </div>
              )}

              <div className={styles.contentArea}>
                <TreeCollapseProvider value={treeCollapseValue}>
                  <MergeRequestTitleContext.Provider value={setMrTitle}>
                    {children}
                  </MergeRequestTitleContext.Provider>
                </TreeCollapseProvider>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {isCommitDetailRoute ? (
        <div className={styles.commitDetailContentShell}>
          <TreeCollapseProvider value={treeCollapseValue}>
            {children}
          </TreeCollapseProvider>
        </div>
      ) : null}
    </div>
  );
}
