'use client';

import { useParams, usePathname, useSearchParams } from 'next/navigation';
import { resolveRepositoryBlobRoute } from '@/lib/utils/repository-file-route';
import {
  applyRepositoryRefStateToSearchParams,
  resolveRepositoryRefState,
} from '@/lib/utils/repository-ref';

export function useFilePathContext() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();

  const isBlobPage = pathname.includes('/blob/');

  let currentBranch: string;
  let pathSegments: string[];
  let currentPath: string;

  if (isBlobPage) {
    const rawFilePathSegments = (params.filePath as string[] | undefined) || [];
    const blobRoute = resolveRepositoryBlobRoute({
      searchBranch: searchParams.get('branch'),
      rawFilePathSegments,
    });
    const refState = resolveRepositoryRefState({
      searchBranch: blobRoute.branchName,
      searchTag: searchParams.get('tag'),
      searchSha: searchParams.get('sha'),
    });
    currentBranch = refState.branchName;
    pathSegments = blobRoute.filePathSegments;
    currentPath = blobRoute.filePath;
  } else {
    const refState = resolveRepositoryRefState({
      searchBranch: searchParams.get('branch'),
      searchTag: searchParams.get('tag'),
      searchSha: searchParams.get('sha'),
    });
    currentBranch = refState.branchName;
    currentPath = searchParams.get('path') || '';
    pathSegments = currentPath ? currentPath.split('/') : [];
  }

  const refState = resolveRepositoryRefState({
    searchBranch: currentBranch,
    searchTag: searchParams.get('tag'),
    searchSha: searchParams.get('sha'),
  });

  const buildQuery = (path?: string) => {
    const qs = new URLSearchParams();
    applyRepositoryRefStateToSearchParams(qs, refState);
    if (path) qs.set('path', path);
    const str = qs.toString();
    return str ? `?${str}` : '';
  };

  return {
    currentBranch: refState.branchName,
    currentTag: refState.tagName,
    currentSha: refState.sha,
    currentRefType: refState.currentRefType,
    currentRefName: refState.currentRefName,
    pathSegments,
    currentPath,
    isBlobPage,
    buildQuery,
  };
}
