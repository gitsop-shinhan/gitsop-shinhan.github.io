'use client';

import { sitePath } from '@/lib/utils/site-path';
import { isValidElement } from 'react';
import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import rehypeRaw from 'rehype-raw';
import { gitlabHtmlSanitizeSchema } from '@/lib/markdown/gitlab-html-schema';
import { resolveMarkdownLinkHref } from './link-resolution';
import RepositoryMarkdownImage from './repository-markdown-image';
import styles from './markdown-viewer.module.css';

export interface MarkdownViewerLinkContext {
  basePath: string;
  currentFilePath: string;
  currentBranch?: string;
  currentTag?: string;
  currentSha?: string;
}

export interface MarkdownViewerImageContext {
  projectId: number;
}

export interface MarkdownViewerProps {
  content: string;
  className?: string;
  linkContext?: MarkdownViewerLinkContext;
  imageContext?: MarkdownViewerImageContext;
}

const extractText = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map((child) => extractText(child)).join('');
  }

  if (isValidElement(node)) {
    return extractText(node.props.children as ReactNode);
  }

  return '';
};

const slugifyHeading = (value: string): string => value
  .toLowerCase()
  .trim()
  .replace(/[`~!@#$%^&*()+=\[\]{}|\\:;"'<>,.?/]/g, '')
  .replace(/\s+/g, '-')
  .replace(/-+/g, '-');

const headingWithId = (tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6') => {
  function Heading({ children }: { children?: ReactNode }) {
    const id = slugifyHeading(extractText(children));
    const Tag = tag;
    return <Tag id={id}>{children}</Tag>;
  }

  return Heading;
};

const markdownComponents: Components = {
  h1: headingWithId('h1'),
  h2: headingWithId('h2'),
  h3: headingWithId('h3'),
  h4: headingWithId('h4'),
  h5: headingWithId('h5'),
  h6: headingWithId('h6'),
};

export default function MarkdownViewer({
  content,
  className,
  linkContext,
  imageContext,
}: MarkdownViewerProps) {
  const components: Components = {
    ...markdownComponents,
    a: ({ node, href, children, ...props }) => {
      void node;

      return (
        <a
          {...props}
          href={sitePath(resolveMarkdownLinkHref({
            href,
            basePath: linkContext?.basePath,
            currentFilePath: linkContext?.currentFilePath,
            currentBranch: linkContext?.currentBranch,
            currentTag: linkContext?.currentTag,
            currentSha: linkContext?.currentSha,
          }) ?? '')}
        >
          {children}
        </a>
      );
    },
    img: ({ node, src, alt, ...props }) => {
      void node;

      return (
        <RepositoryMarkdownImage
          {...props}
          src={src}
          alt={alt}
          linkContext={linkContext}
          imageContext={imageContext}
        />
      );
    },
  };

  return (
    <div className={`${styles.markdown}${className ? ` ${className}` : ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, gitlabHtmlSanitizeSchema]]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
