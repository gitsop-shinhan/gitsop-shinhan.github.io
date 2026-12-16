'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { App } from 'antd';
import {
  CopyOutlined,
  HistoryOutlined,
  TagOutlined,
} from '@/components/common/icons';
import ProfileAvatar from '@/components/common/profile-avatar';
import { PipelineStatusTag } from '@/components/pipelines/common/pipeline-status';
import { useTranslations } from 'next-intl';
import { getRelativeTime } from '@/lib/utils/date';
import type { PipelineStatus } from '@/types/merge-request';
import { useRepoParams } from '@/hooks/useRepoParams';
import { useFilePathContext } from '@/hooks/useFilePathContext';
import { copyToClipboard } from '@/lib/utils/clipboard';
import styles from './CommitBar.module.css';

interface CommitInfo {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
  author_name?: string;
  author_initials?: string;
  authorAvatarUrl?: string;
  author_email?: string;
  committed_date?: string;
  web_url?: string;
}

interface CommitBarProps {
  latestCommit: CommitInfo;
  pipelineStatus?: PipelineStatus;
  tagName?: string;
}

export default function CommitBar({ latestCommit, pipelineStatus, tagName }: CommitBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { basePath } = useRepoParams();
  const { currentBranch, currentPath } = useFilePathContext();
  const tRepo = useTranslations('repository');
  const tCommon = useTranslations('common');
  const { message } = App.useApp();

  const handleCopyCommitId = async () => {
    if (!latestCommit?.short_id) return;
    const ok = await copyToClipboard(latestCommit.id || latestCommit.short_id);
    if (ok) {
      message.success(tCommon('commitList.copySuccess'));
    } else {
      message.error(tCommon('commitList.copyFailed'));
    }
  };

  const handleOpenCommitDetail = () => {
    const commitId = latestCommit.id || latestCommit.short_id;
    if (!commitId) {
      message.warning(tRepo('missingCommitId'));
      return;
    }

    const queryParams = new URLSearchParams();
    if (currentBranch) {
      queryParams.set('branch', currentBranch);
    }
    const queryString = queryParams.toString();
    const query = queryString ? `?${queryString}` : '';
    router.push(`${basePath}/commits/${encodeURIComponent(commitId)}${query}`);
  };

  return (
    <div className={styles.commitBar}>
      <ProfileAvatar
        name={latestCommit.author_name}
        fallbackLabel={latestCommit.author_initials}
        avatarSrc={latestCommit.authorAvatarUrl}
        size={36}
        style={{ flexShrink: 0, backgroundColor: '#666', color: '#fff', fontSize: 16, fontWeight: 600 }}
      />
      <div
        className={styles.commitBarText}
        role="button"
        tabIndex={0}
        onClick={handleOpenCommitDetail}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleOpenCommitDetail();
          }
        }}
      >
        <span className={styles.commitMessage}>
          {latestCommit.title || latestCommit.message}
        </span>
        <div className={styles.commitMeta}>
          <span>
            {tRepo('commitAuthor', { name: latestCommit.author_name || '' })}
          </span>
          <span>
            {latestCommit.committed_date
              ? getRelativeTime(latestCommit.committed_date, tRepo)
              : ''}
          </span>
        </div>
      </div>
      {pipelineStatus && pipelineStatus !== 'no_pipeline' && (
        <PipelineStatusTag status={pipelineStatus} />
      )}
      {tagName && (
        <span className={styles.tagBadge}>
          <TagOutlined style={{ fontSize: 12 }} />
          {tagName}
        </span>
      )}
      <div className={styles.commitButtonComplex}>
        <span className={styles.commitHash}>
          {latestCommit.short_id || latestCommit.id?.slice(0, 8) || '-'}
        </span>
        <button
          type="button"
          className={styles.commitCopyBtn}
          onClick={handleCopyCommitId}
        >
          <CopyOutlined style={{ fontSize: 12 }} />
        </button>
        <button
          type="button"
          className={styles.commitHistoryBtn}
          onClick={() => {
            const params = new URLSearchParams(searchParams.toString());
            params.delete('projectId');
            params.delete('prjId');
            if (currentBranch) {
              params.set('branch', currentBranch);
            }
            if (currentPath) {
              params.set('path', currentPath);
            } else {
              params.delete('path');
            }
            if (searchParams.has('tag')) {
              params.delete('tag');
            }
            params.delete('sha');
            const qs = params.toString();
            const query = qs ? `?${qs}` : '';
            router.push(`${basePath}/commits${query}`);
          }}
        >
          <HistoryOutlined style={{ fontSize: 12 }} />
        </button>
      </div>
    </div>
  );
}
