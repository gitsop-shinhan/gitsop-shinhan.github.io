'use client';

import dynamic from 'next/dynamic';
import { Avatar, Button, Typography } from 'antd';
import { MessageOutlined } from '@/components/common/icons';
import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { usePathname, useSearchParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { gitlabHtmlSanitizeSchema } from '@/lib/markdown/gitlab-html-schema';
import { MR_DETAIL_TAB_QUERY_KEY } from '@/lib/merge-requests/mr-detail-tab';
import type { MRDiffComment } from './types';
import styles from './changes-comment-thread.module.css';

const { Text } = Typography;
const MarkdownEditor = dynamic(() => import('@/components/common/markdown-editor'), {
  ssr: false,
});

export type ChangesCommentThreadData = {
  id: number;
  rootComment: MRDiffComment;
  replies: MRDiffComment[];
};

type ComposerProps = {
  draft: string;
  placeholder: string;
  submitLabel: string;
  loading: boolean;
  overLimit: boolean;
  counterLabel: string;
  maxLength: number;
  cancelLabel: string;
  onChange: (nextMarkdown: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
};

export type ChangesCommentThreadProps = {
  thread: ChangesCommentThreadData;
  formatTime: (value: string) => string;
  onReply: (comment: MRDiffComment) => void;
  composer?: ComposerProps;
  composerOnly?: boolean;
  connectorAbove?: boolean;
  connectorBelow?: boolean;
};

const getAuthorName = (comment: MRDiffComment) => comment.authorName?.trim() || 'System';

const getAuthorDisplayName = (comment: MRDiffComment) =>
  getAuthorName(comment).replace(/^(Reviewer|QA)\s+/i, '').trim();

const renderAvatar = (comment: MRDiffComment) => {
  const author = getAuthorDisplayName(comment);
  return (
    <Avatar size={24} src={comment.authorAvatarUrl || undefined} className={styles.avatar}>
      {author.slice(0, 1).toUpperCase()}
    </Avatar>
  );
};

const renderMarkdown = (value: string, className: string) => {
  if (!value.trim()) {
    return null;
  }

  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, gitlabHtmlSanitizeSchema]]}
      >
        {value}
      </ReactMarkdown>
    </div>
  );
};

const renderActionButton = (
  label: string,
  icon: ReactNode,
  onClick?: () => void,
) => {
  if (!onClick) {
    return null;
  }

  return (
    <Button
      size="small"
      type="text"
      className={styles.actionButton}
      icon={icon}
      aria-label={label}
      onClick={onClick}
    />
  );
};

const renderReplyItem = (
  comment: MRDiffComment,
  formatTime: (value: string) => string,
) => {
  const author = getAuthorDisplayName(comment);

  return (
    <div key={comment.id} className={styles.replyItem}>
      <div className={styles.replyAvatarColumn}>{renderAvatar(comment)}</div>
      <div className={styles.replyBody}>
        <div className={styles.replyMeta}>
          <Text className={styles.replyAuthor}>{author}</Text>
          <Text className={styles.replyTime}>{formatTime(comment.createdAt)}</Text>
        </div>
        {renderMarkdown(comment.text, styles.replyMarkdown)}
      </div>
    </div>
  );
};

export default function ChangesCommentThread({
  thread,
  formatTime,
  onReply,
  composer,
  composerOnly = false,
  connectorAbove = false,
  connectorBelow = false,
}: ChangesCommentThreadProps) {
  const t = useTranslations('mr');
  const { rootComment, replies } = thread;
  const author = getAuthorDisplayName(rootComment);
  const hasReplyChain = replies.length > 0;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const mrIdLabel = pathname.split('/').filter(Boolean).at(-1) ?? '';
  const overviewHref = (() => {
    const nextSearchParams = new URLSearchParams(searchParams?.toString() ?? '');
    nextSearchParams.set(MR_DETAIL_TAB_QUERY_KEY, 'overview');
    const query = nextSearchParams.toString();
    return query ? `${pathname}?${query}` : pathname;
  })();
  const isStandaloneComposer = composerOnly && Boolean(composer);
  const threadStyle: CSSProperties = {
    width: '100%',
    minWidth: 0,
    paddingLeft: isStandaloneComposer ? 0 : 16,
    boxSizing: 'border-box',
    position: 'relative',
  };
  const cardShellStyle: CSSProperties = {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: '28px minmax(0, 1fr)',
    columnGap: 12,
    alignItems: 'start',
    width: '100%',
  };
  const gutterLineTop = connectorAbove ? -12 : hasReplyChain ? 0 : 28;
  const gutterLineBottom = connectorBelow ? -12 : 0;
  const gutterLineStyle: CSSProperties = {
    position: 'absolute',
    top: gutterLineTop,
    bottom: gutterLineBottom,
    left: 14,
    width: 1,
    background: 'var(--mr-changes-border-secondary)',
  };
  const composerShellStyle: CSSProperties = {
    position: 'relative',
    marginTop: 12,
    padding: isStandaloneComposer
      ? '0'
      : '16px 16px 16px 56px',
    background: isStandaloneComposer ? 'transparent' : 'var(--mr-changes-layout-bg)',
    width: '100%',
    boxSizing: 'border-box',
  };
  const composerGutterStyle: CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: isStandaloneComposer ? 24 : 40,
    background: 'var(--mr-changes-surface-bg)',
    borderRight: '1px solid var(--mr-changes-border-secondary)',
  };
  const composerPanelStyle: CSSProperties = {
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    overflow: 'hidden',
  };

  if (composerOnly && composer) {
    return (
      <div className={styles.thread} style={threadStyle}>
        <div
          className={`${styles.composerShell} ${styles.composerShellStandalone}`}
          style={composerShellStyle}
        >
          {isStandaloneComposer ? null : <div aria-hidden style={composerGutterStyle} />}
          <div className={styles.composerPanel} style={composerPanelStyle}>
            <MarkdownEditor
              className={styles.editorRoot}
              actions={{
                onChange: composer.onChange,
              }}
              placeholder={composer.placeholder}
              value={composer.draft}
              autoFocus
              maxLength={composer.maxLength}
            />
            <div className={styles.composerFooterRow}>
              <div className={styles.composerActions}>
                <Button
                  type="primary"
                  className={styles.composerButton}
                  loading={composer.loading}
                  disabled={composer.draft.trim().length === 0 || composer.overLimit}
                  onClick={composer.onSubmit}
                >
                  {composer.submitLabel}
                </Button>
                <Button
                  className={styles.composerButton}
                  onClick={composer.onCancel}
                  disabled={composer.loading}
                >
                  {composer.cancelLabel}
                </Button>
              </div>
              <div className={`${styles.counter} ${composer.overLimit ? styles.counterError : ''}`}>
                {composer.counterLabel}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.thread} style={threadStyle}>
      <div className={styles.cardShell} style={cardShellStyle}>
        <div aria-hidden style={gutterLineStyle} />
        <div className={styles.avatarColumn}>
          {renderAvatar(rootComment)}
        </div>
        <div className={styles.commentCard}>
          <div className={styles.commentHeader}>
            <div className={styles.commentMeta}>
              <Text className={styles.commentSummary}>
                {t.rich('inlineCommentSummary', {
                  name: author, id: mrIdLabel,
                  author: text => <span className={styles.summaryAuthor}>{text}</span>,
                  request: text => <Link href={overviewHref} className={styles.lineLink}>{text}</Link>,
                })}
              </Text>
              <Text className={styles.commentTime}>
                {formatTime(rootComment.createdAt)}
              </Text>
            </div>
            <div className={styles.headerActions}>
              {renderActionButton('Reply', <MessageOutlined />, () => onReply(rootComment))}
            </div>
          </div>
          <div className={styles.commentBodySection}>
            {renderMarkdown(rootComment.text, styles.markdown)}
          </div>
          {replies.length > 0 || composer ? (
            <div className={styles.commentFooter}>
              {replies.length > 0 ? (
                <div className={styles.replyList}>
                  {replies.map((reply) => renderReplyItem(reply, formatTime))}
                </div>
              ) : null}
              {composer ? (
                <div className={styles.footerComposer}>
                  <MarkdownEditor
                    className={styles.editorRoot}
                    actions={{
                      onChange: composer.onChange,
                    }}
                    placeholder={composer.placeholder}
                    value={composer.draft}
                    autoFocus
                    maxLength={composer.maxLength}
                  />
                  <div className={styles.composerFooterRow}>
                    <div className={styles.composerActions}>
                      <Button
                        type="primary"
                        className={styles.composerButton}
                        loading={composer.loading}
                        disabled={composer.draft.trim().length === 0 || composer.overLimit}
                        onClick={composer.onSubmit}
                      >
                        {composer.submitLabel}
                      </Button>
                      <Button
                        className={styles.composerButton}
                        onClick={composer.onCancel}
                        disabled={composer.loading}
                      >
                        {composer.cancelLabel}
                      </Button>
                    </div>
                    <div className={`${styles.counter} ${composer.overLimit ? styles.counterError : ''}`}>
                      {composer.counterLabel}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
