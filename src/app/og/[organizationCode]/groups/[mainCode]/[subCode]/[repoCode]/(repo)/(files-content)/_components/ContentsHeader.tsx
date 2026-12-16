'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import { sitePath } from '@/lib/utils/site-path';
import { useMemo, useState, useCallback } from 'react';
import Image from 'next/image';
import { App, Button, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import {
  AppIcon,
  CheckOutlined,
  DownOutlined,
  EllipsisOutlined,
  CopyOutlined,
  FolderOpenOutlined,
  ForkOutlined,
  ShiIconFileList,
  TagOutlined,
} from '@/components/common/icons';
import GitlabLogo500RgbPng from '@/assets/icons/hddn/GitlabLogo500Rgb.png';
import SolBreadcrumb from '@/components/common/sol-breadcrumb';
import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import {
  getApiClient,
  getGitProjectsProjectIdRepositoryBranches,
  getGitProjectsProjectIdRepositoryCommits,
  getGitProjectsProjectIdRepositoryTags,
  getGitGroups,
  getGitGroupsGroupId,
  getGitGroupGroupIdProjects,
  postGitProjectsProjectIdRepositoryBranches,
  postGitProjectsProjectIdRepositoryTags,
} from '@/services/apis';
import { useRepoParams } from '@/hooks/useRepoParams';
import { useFilePathContext } from '@/hooks/useFilePathContext';
import BranchCreateModal from '@/components/common/branch-create-modal';
import TagCreateModal from '@/components/common/tag-create-modal';
import type { TagCreateCommitOption } from '@/components/common/tag-create-modal/types';
import RepositoryRefSelect from '@/components/repository/repository-ref-select';
import type { RepositoryRefOption } from '@/components/repository/repository-ref-select/types';
import { copyToClipboard } from '@/lib/utils/clipboard';
import {
  applyRepositoryBranchSelection,
  applyRepositoryCommitSelection,
  applyRepositoryTagSelection,
  resolveRepositoryRefState,
} from '@/lib/utils/repository-ref';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';
import { useTreeCollapse } from '../../tree-collapse-context';
import { isGitlabCiConfigFileName } from '@/lib/utils/repository-gitlab-ci';
import styles from './ContentsHeader.module.css';

interface ContentsHeaderProps {
  pathSegments: string[];
  buildQuery: (path?: string) => string;
}

export default function ContentsHeader({
  pathSegments,
  buildQuery,
}: ContentsHeaderProps) {
  const { isTreeCollapsed, toggleTreeCollapse } = useTreeCollapse();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { message } = App.useApp();
  const { isBlobPage } = useFilePathContext();
  const { organizationCode, repoCode, mainCode, subCode, projectId, basePath } = useRepoParams();
  const tRepo = useTranslations('repository');
  const tCommon = useTranslations('common');
  const showRootActions = pathSegments.length === 0;

  const currentRefState = useMemo(() => resolveRepositoryRefState({
    searchBranch: searchParams.get('branch'),
    searchTag: searchParams.get('tag'),
    searchSha: searchParams.get('sha'),
  }), [searchParams]);

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [tagModalOpen, setTagModalOpen] = useState(false);
  const [addDropdownOpen, setAddDropdownOpen] = useState(false);
  const [cloneDropdownOpen, setCloneDropdownOpen] = useState(false);

  // 브랜치 목록 API
  const { data: branchResponse, refetch: refetchBranches } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'repositoryBranches', projectId),
    queryFn: () =>
      getGitProjectsProjectIdRepositoryBranches(getApiClient(), {
        pathParams: { projectId },
      }),
    enabled: projectId > 0,
  });

  const { data: tagResponse, refetch: refetchTags } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'repositoryTags', projectId),
    queryFn: () =>
      getGitProjectsProjectIdRepositoryTags(getApiClient(), {
        pathParams: { projectId },
      }),
    enabled: projectId > 0,
  });

  const { data: tagCreateCommitsResponse } = useQuery({
    queryKey: buildOrganizationQueryKey(
      organizationCode,
      'repositoryTagCreateCommits',
      projectId,
      currentRefState.branchName,
    ),
    queryFn: () =>
      getGitProjectsProjectIdRepositoryCommits(getApiClient(), {
        pathParams: { projectId },
        query: {
          branchName: currentRefState.branchName,
          perPage: '10',
        },
      }),
    enabled: projectId > 0 && Boolean(currentRefState.branchName) && !isBlobPage,
  });

  // Clone URL 조회: rootGroup → subGroup → projects 순으로 groupId 해석
  const { data: rootGroupsData } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'gitGroups'),
    queryFn: () => getGitGroups(getApiClient(), { pathParams: {} }),
    staleTime: 0,
  });

  const rootGroup = rootGroupsData?.result?.groups?.find((g) => g.name === mainCode);
  const rootGroupId = rootGroup ? Number(rootGroup.id) : null;

  const { data: subGroupsData } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'gitSubGroups', rootGroupId),
    queryFn: () => getGitGroupsGroupId(getApiClient(), { pathParams: { groupId: rootGroupId! } }),
    enabled: !!rootGroupId,
    staleTime: 0,
  });

  const subGroup = subGroupsData?.result?.subgroups?.find((g) => g.name === subCode);
  const subGroupId = subGroup ? Number(subGroup.id) : null;
  const groupIdForProjects = subCode !== '-' ? subGroupId : rootGroupId;

  const { data: projectsData } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'gitProjects', groupIdForProjects),
    queryFn: () => getGitGroupGroupIdProjects(getApiClient(), { pathParams: { groupId: groupIdForProjects! } }),
    enabled: !!groupIdForProjects,
    staleTime: 0,
  });

  const branchOptions = useMemo<RepositoryRefOption[]>(() => {
    const names = (branchResponse?.result?.branches ?? [])
      .map((branch) => branch.name?.trim())
      .filter((name): name is string => Boolean(name));

    if (!names.includes(currentRefState.branchName)) {
      names.unshift(currentRefState.branchName);
    }

    return names.map((name) => ({
      type: 'branch',
      name,
    }));
  }, [branchResponse, currentRefState.branchName]);

  const tagOptions = useMemo<RepositoryRefOption[]>(() => {
    const mapped = (tagResponse?.result?.tags ?? []).reduce<RepositoryRefOption[]>((acc, tag) => {
      const name = tag.name?.trim();
      const sha = tag.commit?.id?.trim() || tag.target?.trim();

      if (!name || !sha) {
        return acc;
      }

      acc.push({
        type: 'tag',
        name,
        sha,
      });

      return acc;
    }, []);

    if (
      currentRefState.currentRefType === 'tag'
      && currentRefState.tagName
      && currentRefState.sha
      && !mapped.some((option) => option.name === currentRefState.tagName)
    ) {
      mapped.unshift({
        type: 'tag',
        name: currentRefState.tagName,
        sha: currentRefState.sha,
      });
    }

    return mapped;
  }, [currentRefState.currentRefType, currentRefState.sha, currentRefState.tagName, tagResponse]);

  const commitOptions = useMemo<RepositoryRefOption[]>(() => {
    if (currentRefState.currentRefType !== 'commit' || !currentRefState.sha) {
      return [];
    }

    return [
      {
        type: 'commit',
        name: currentRefState.sha,
      },
    ];
  }, [currentRefState.currentRefType, currentRefState.sha]);

  const handleRefSelect = useCallback((option: RepositoryRefOption) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('projectId');
    params.delete('prjId');
    params.delete('path');

    if (option.type === 'tag') {
      if (!option.sha) {
        return;
      }

      applyRepositoryTagSelection(params, {
        branchName: currentRefState.branchName,
        tagName: option.name,
        sha: option.sha,
      });
    } else if (option.type === 'commit') {
      applyRepositoryCommitSelection(params, {
        branchName: currentRefState.branchName,
        sha: option.name,
      });
    } else {
      applyRepositoryBranchSelection(params, {
        branchName: option.name,
      });
    }

    router.push(`${basePath}?${params.toString()}`);
  }, [basePath, currentRefState.branchName, router, searchParams]);

  const sourceBranchOptions = useMemo(() => {
    const branches = branchResponse?.result?.branches ?? [];
    return branches.filter((b) => b.name).map((b) => b.name!);
  }, [branchResponse]);

  const tagCreateCommitOptions = useMemo<TagCreateCommitOption[]>(() => (
    (tagCreateCommitsResponse?.result?.commits ?? [])
      .map((commit) => {
        const sha = commit.id ?? commit.short_id ?? '';
        const title = commit.title ?? commit.message ?? sha.slice(0, 8) ?? '-';

        return { sha, title };
      })
      .filter((commit) => commit.sha.trim().length > 0)
  ), [tagCreateCommitsResponse?.result?.commits]);

  const addMenuItems: MenuProps['items'] = [
    {
      key: 'group',
      type: 'group',
      label: tRepo('addGroupTitle'),
      children: [
        { key: 'new-branch', icon: <ForkOutlined />, label: tRepo('newBranch') },
        { key: 'new-tag', icon: <TagOutlined />, label: tRepo('newTag') },
      ],
    },
  ];

  const handleAddMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'new-branch') setBranchModalOpen(true);
    if (key === 'new-tag') setTagModalOpen(true);
  };

  const moreMenuItems: MenuProps['items'] = [
    { key: 'copy-permalink', label: tRepo('copyPermalink') },
  ];

  const handleMoreMenuClick: MenuProps['onClick'] = useCallback(async ({ key }: { key: string }) => {
    if (key === 'copy-permalink') {
      const ok = await copyToClipboard(window.location.href);
      if (ok) {
        message.success(tRepo('permalinkCopied'));
      } else {
        message.error(tRepo('permalinkCopyFailed'));
      }
    }
  }, [message, tRepo]);

  const cloneUrl = useMemo(() => {
    const projects = projectsData?.result?.projects ?? [];
    const project = projects.find((p: { id?: number }) => p.id === projectId);
    return project?.http_url_to_repo || project?.ssh_url_to_repo || '';
  }, [projectsData, projectId]);

  const [cloneCopied, setCloneCopied] = useState(false);

  const handleCloneCopy = useCallback(async () => {
    const ok = await copyToClipboard(cloneUrl);
    if (ok) {
      message.success(tRepo('cloneCopied'));
      setCloneCopied(true);
      setTimeout(() => setCloneCopied(false), 2000);
    } else {
      message.error(tRepo('cloneCopyFailed'));
    }
  }, [cloneUrl, message, tRepo]);

  const cloneDropdownRender = () => (
    <div className={styles.cloneDropdown}>
      <div className={styles.cloneDesc}>
        {tRepo('cloneDesc')}
      </div>
      <div className={styles.cloneUrlRow}>
        <div className={styles.cloneUrlText}>
          <span className={styles.cloneUrlTag}>{cloneUrl}</span>
        </div>
        <button
          type="button"
          className={styles.cloneUrlCopyBtn}
          onClick={handleCloneCopy}
        >
          {cloneCopied
            ? <CheckOutlined style={{ fontSize: 16, color: 'var(--color-success)' }} />
            : <CopyOutlined />}
        </button>
      </div>
    </div>
  );

  const breadcrumbItems: BreadcrumbItemInput[] = useMemo(() => {
    const items: BreadcrumbItemInput[] = [
      {
        label: repoCode,
        onClick: () => router.push(`${basePath}${buildQuery()}`),
      },
    ];
    pathSegments.forEach((segment, index) => {
      const segmentPath = pathSegments.slice(0, index + 1).join('/');
      const isLast = index === pathSegments.length - 1;
      items.push({
        label: segment,
        ...(isLast ? {} : { onClick: () => router.push(`${basePath}${buildQuery(segmentPath)}`) }),
      });
    });
    return items;
  }, [repoCode, pathSegments, basePath, buildQuery, router]);

  const contentTitle = pathSegments.length > 0
    ? pathSegments[pathSegments.length - 1]
    : repoCode;
  const isGitlabCiConfigBlobTitle = isBlobPage && isGitlabCiConfigFileName(contentTitle);

  const renderHeaderActions = (className: string) => (
    <div className={className}>
      {showRootActions && (
        <Dropdown
          menu={{ items: addMenuItems, onClick: handleAddMenuClick }}
          trigger={['click']}
          classNames={{ root: styles.dropdownOverlay }}
          onOpenChange={setAddDropdownOpen}
        >
          <Button className={styles.dropdownBtn}>
            <span>{tCommon('add')}</span>
            <DownOutlined style={{ transform: addDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
          </Button>
        </Dropdown>
      )}
      <Button
        icon={<Image src={sitePath('/icons/icon-vscode.png')} alt="" width={18} height={18} />}
        aria-disabled
      >
        VS Code
      </Button>
      {showRootActions && (
        <Dropdown
          trigger={['click']}
          popupRender={cloneDropdownRender}
          onOpenChange={setCloneDropdownOpen}
        >
          <Button className={styles.dropdownBtn}>
            <span>{tRepo('ui.cloneLabel')}</span>
            <DownOutlined style={{ transform: cloneDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
          </Button>
        </Dropdown>
      )}
      <Dropdown
        menu={{ items: moreMenuItems, onClick: handleMoreMenuClick }}
        trigger={['click']}
        classNames={{ root: styles.dropdownOverlay }}
      >
        <Button
          className={styles.moreBtn}
          type="text"
          icon={<EllipsisOutlined className={styles.moreBtnIcon} />}
        />
      </Dropdown>
    </div>
  );

  return (
    <div className={styles.contentsHeader}>
      {/* Row 1: 브랜치 선택기 + 경로 breadcrumb (+ 비상세 페이지 액션 버튼) */}
      <div className={styles.contentsRow1}>
        <div className={styles.contentsRow1Main}>
          {isTreeCollapsed && (
            <button
              type="button"
              className={styles.menuTreeBtn}
              onClick={toggleTreeCollapse}
            >
              <span className={styles.menuTreeLabel}>{tRepo('ui.filesLabel')}</span>
              <AppIcon
                name='ShiIconPanelLeft'
                aria-hidden='true'
                style={{ fontSize: 16, color: 'var(--color-text-primary)' }}
              />
            </button>
          )}
          <RepositoryRefSelect
            className={isTreeCollapsed ? styles.collapsedRefSelect : undefined}
            data={{
              selectedName: currentRefState.currentRefName,
              selectedType: currentRefState.currentRefType,
              branchOptions,
              tagOptions,
              commitOptions,
              disabled: branchOptions.length === 0 && tagOptions.length === 0 && commitOptions.length === 0,
            }}
            actions={{
              onSelectRef: handleRefSelect,
            }}
          />

          <div className={styles.breadcrumbGroup}>
            <SolBreadcrumb items={breadcrumbItems} />
            <button
              type="button"
              className={styles.breadcrumbCopyBtn}
              onClick={async () => {
                const textToCopy = pathSegments.length > 0 ? pathSegments.join('/') : repoCode;
                const ok = await copyToClipboard(textToCopy);
                if (ok) {
                  message.success(tRepo('pathCopied'));
                } else {
                  message.error(tRepo('pathCopyFailed'));
                }
              }}
            >
              <CopyOutlined />
            </button>
          </div>
        </div>
        {!isBlobPage && (
          <div className={styles.contentsRow1Right}>
            {renderHeaderActions(styles.contentsHeaderRight)}
          </div>
        )}
      </div>

      {pathSegments.length > 0 && (
        <div className={styles.contentsRow2}>
          <div className={styles.contentTitleGroup}>
            {isBlobPage ? (
              isGitlabCiConfigBlobTitle ? (
                <Image
                  src={GitlabLogo500RgbPng}
                  alt=''
                  width={20}
                  height={20}
                  className={styles.contentTitleGitlabIcon}
                />
              ) : (
                <ShiIconFileList style={{ fontSize: 24, color: 'var(--color-text-secondary)' }} />
              )
            ) : (
              <FolderOpenOutlined style={{ fontSize: 24, color: 'var(--color-text-secondary)' }} />
            )}
            <h3 className={styles.contentTitle}>{contentTitle}</h3>
          </div>
          {isBlobPage ? renderHeaderActions(styles.contentsHeaderRight) : null}
        </div>
      )}
      {!isBlobPage && (
        <BranchCreateModal
          open={branchModalOpen}
          onClose={() => setBranchModalOpen(false)}
          onSubmit={async (input) => {
            if (!projectId) throw new Error(clientFeedback('branchProject'));
            await postGitProjectsProjectIdRepositoryBranches(getApiClient(), {
              pathParams: { projectId },
              body: { branchName: input.name, ref: input.ref },
            });
            await refetchBranches();
          }}
          sourceBranchOptions={sourceBranchOptions}
          messageApi={message}
        />
      )}
      {!isBlobPage && (
        <TagCreateModal
          open={tagModalOpen}
          onClose={() => setTagModalOpen(false)}
          onSubmit={async (input) => {
            if (!projectId) throw new Error(clientFeedback('tagProject'));
            const response = await postGitProjectsProjectIdRepositoryTags(getApiClient(), {
              pathParams: { projectId },
              body: { name: input.name, target: input.targetRef, message: input.description },
            });
            await refetchTags();
            const commit = response?.result?.tag?.commit;
            return {
              createdAt: commit?.committed_date,
              committedDate: commit?.committed_date,
              targetSha: commit?.short_id || commit?.id?.slice(0, 7),
            };
          }}
          branchOptions={sourceBranchOptions}
          commitOptions={tagCreateCommitOptions}
          messageApi={message}
        />
      )}
    </div>
  );
}
