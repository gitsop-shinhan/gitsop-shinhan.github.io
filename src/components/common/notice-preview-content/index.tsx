'use client';

import styles from './notice-preview-content.module.css';

export type NoticePreviewContentProps = {
  content?: string;
  emptyContent: string;
  className?: string;
};

const joinClassNames = (...tokens: Array<string | undefined | null | false>) => tokens.filter(Boolean).join(' ');

export default function NoticePreviewContent({
  content,
  emptyContent,
  className,
}: NoticePreviewContentProps) {
  return (
    <div
      className={joinClassNames(styles.previewBody, className)}
      dangerouslySetInnerHTML={{
        __html: content?.trim() || `<p>${emptyContent}</p>`,
      }}
    />
  );
}
