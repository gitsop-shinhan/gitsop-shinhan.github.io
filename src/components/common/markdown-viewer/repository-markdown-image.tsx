'use client';

import type { ImgHTMLAttributes } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { getApiClient } from '@/services/apis';
import type {
  MarkdownViewerImageContext,
  MarkdownViewerLinkContext,
} from './index';
import { resolveMarkdownRepositoryAssetTarget } from './link-resolution';

type RepositoryMarkdownImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src'
> & {
  src?: string;
  linkContext?: MarkdownViewerLinkContext;
  imageContext?: MarkdownViewerImageContext;
};

const encodeRepositoryFilePath = (value: string) => encodeURIComponent(encodeURIComponent(value));

export default function RepositoryMarkdownImage({
  src,
  alt,
  title,
  linkContext,
  imageContext,
  ...props
}: RepositoryMarkdownImageProps) {
  const assetTarget = useMemo(() => {
    if (!src || !linkContext || !imageContext) {
      return null;
    }

    return resolveMarkdownRepositoryAssetTarget({
      href: src,
      currentFilePath: linkContext.currentFilePath,
      currentBranch: linkContext.currentBranch,
      currentTag: linkContext.currentTag,
      currentSha: linkContext.currentSha,
    });
  }, [
    imageContext,
    linkContext,
    src,
  ]);
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(src);

  useEffect(() => {
    if (!src) {
      setResolvedSrc(undefined);
      return;
    }

    if (!imageContext || !assetTarget) {
      setResolvedSrc(src);
      return;
    }

    let isDisposed = false;
    let objectUrl: string | null = null;

    const fetchImage = async () => {
      try {
        const client = getApiClient();
        const response = await client.request<Blob>({
          method: 'GET',
          url: `/git/projects/${imageContext.projectId}/repository/files/${encodeRepositoryFilePath(assetTarget.filePath)}/raw`,
          params: {
            ...(assetTarget.branchName ? { branchName: assetTarget.branchName } : {}),
            ...(assetTarget.sha ? { sha: assetTarget.sha } : {}),
          },
          responseType: 'blob',
        });

        const blob = /\.svg$/i.test(assetTarget.filePath)
          ? new Blob([response.data], { type: 'image/svg+xml' })
          : response.data;
        objectUrl = URL.createObjectURL(blob);

        if (!isDisposed) {
          setResolvedSrc(objectUrl);
        }
      } catch {
        if (!isDisposed) {
          setResolvedSrc(undefined);
        }
      }
    };

    void fetchImage();

    return () => {
      isDisposed = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [assetTarget, imageContext, src]);

  return (
    // Blob URLs from authenticated markdown asset fetches are not compatible with next/image optimization.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={resolvedSrc}
      alt={alt ?? ''}
      title={title}
    />
  );
}
