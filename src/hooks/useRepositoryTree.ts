'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { DataNode } from 'antd/es/tree';
import type { TreeFile } from '@/types/repository';
import {
  fetchRepositoryTreeEntries,
  getRepositoryTreeQueryKey,
  REPOSITORY_TREE_STALE_TIME,
} from '@/services/repository-tree-api';

// ---------------------------------------------------------------------------
// 유틸
// ---------------------------------------------------------------------------

export function sortRepositoryFiles(files: TreeFile[]) {
  return [...files].sort((a, b) => {
    if (a.type === 'tree' && b.type !== 'tree') return -1;
    if (a.type !== 'tree' && b.type === 'tree') return 1;
    if (a.order != null && b.order != null) return a.order - b.order;
    return (a.name || '').localeCompare(b.name || '');
  });
}

export function filesToNodes(files: TreeFile[]): DataNode[] {
  const sorted = sortRepositoryFiles(files);
  return sorted.map((file) => ({
    title: file.name || '',
    key: file.path || file.id || '',
    isLeaf: file.type !== 'tree',
  }));
}

/** items ({ id, path }[]) → 계층형 DataNode[] (MR Changes 탭용) */
export function itemsToTreeData(
  items: { id: string; path: string; label?: string }[],
): DataNode[] {
  type InternalNode = {
    key: string;
    label: string;
    type: 'folder' | 'file';
    fileId?: string;
    children: InternalNode[];
  };

  const root: InternalNode = {
    key: 'root',
    label: '',
    type: 'folder',
    children: [],
  };

  items.forEach((item) => {
    const path = item.path.trim();
    if (!path) return;
    const parts = path.split('/').filter(Boolean);
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const nodeKey = isFile
        ? `file:${item.id}`
        : `folder:${parts.slice(0, index + 1).join('/')}`;

      let nextNode = current.children.find((child) => child.key === nodeKey);
      if (!nextNode) {
        nextNode = {
          key: nodeKey,
          label: isFile ? (item.label ?? part) : part,
          type: isFile ? 'file' : 'folder',
          fileId: isFile ? item.id : undefined,
          children: [],
        };
        current.children.push(nextNode);
      }
      current = nextNode;
    });
  });

  const sortAndConvert = (nodes: InternalNode[]): DataNode[] =>
    nodes
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
        return a.label.localeCompare(b.label);
      })
      .map((node) => ({
        title: node.label,
        key: node.key,
        isLeaf: node.type === 'file',
        children:
          node.children.length > 0
            ? sortAndConvert(node.children)
            : undefined,
      }));

  return sortAndConvert(root.children);
}

// ---------------------------------------------------------------------------
// 훅
// ---------------------------------------------------------------------------

interface UseRepositoryTreeOptions {
  projectId: number;
  branchName?: string;
  sha?: string;
}

interface UseRepositoryTreeResult {
  /** 계층형 트리 데이터 */
  treeData: DataNode[];
  /** 루트 최초 로딩 */
  isLoading: boolean;
  /** 루트 재요청 */
  isFetching: boolean;
  /** on-demand 폴더 로딩 */
  loadDirectory: (path: string, options?: { force?: boolean }) => void;
}

export function useRepositoryTree({
  projectId,
  branchName,
  sha,
}: UseRepositoryTreeOptions): UseRepositoryTreeResult {
  const queryClient = useQueryClient();
  const [onDemandMap, setOnDemandMap] = useState<Record<string, TreeFile[]>>(
    {},
  );
  const loadingDirectoriesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setOnDemandMap({});
    loadingDirectoriesRef.current.clear();
  }, [projectId, branchName, sha]);

  const {
    data: rootFiles = [],
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: getRepositoryTreeQueryKey(projectId, branchName, undefined, sha),
    queryFn: () => fetchRepositoryTreeEntries({ projectId, branchName, sha }),
    enabled: projectId > 0,
    staleTime: REPOSITORY_TREE_STALE_TIME,
    refetchOnWindowFocus: false,
  });

  const loadDirectory = useCallback(
    async (path: string, options?: { force?: boolean }) => {
      const shouldForce = options?.force === true;
      if (!path || projectId <= 0) return;
      const queryKey = getRepositoryTreeQueryKey(projectId, branchName, path, sha);

      if (!shouldForce) {
        if (onDemandMap[path]) return;

        const cachedFiles = queryClient.getQueryData<TreeFile[]>(queryKey);
        if (cachedFiles) {
          setOnDemandMap((prev) => ({ ...prev, [path]: cachedFiles }));
          return;
        }
      }

      if (loadingDirectoriesRef.current.has(path)) return;

      loadingDirectoriesRef.current.add(path);
      try {
        const files = shouldForce
          ? await fetchRepositoryTreeEntries({ projectId, branchName, sha, path })
          : await queryClient.fetchQuery({
            queryKey,
            queryFn: () => fetchRepositoryTreeEntries({ projectId, branchName, sha, path }),
            staleTime: REPOSITORY_TREE_STALE_TIME,
          });

        if (shouldForce) {
          queryClient.setQueryData(queryKey, files);
        }

        setOnDemandMap((prev) => ({ ...prev, [path]: files }));
      } catch {
        // 디렉토리 확장 실패는 트리 상호작용을 막지 않는다.
      } finally {
        loadingDirectoriesRef.current.delete(path);
      }
    },
    [branchName, onDemandMap, projectId, queryClient, sha],
  );

  const treeData = useMemo(() => {
    const rootNodes = filesToNodes(rootFiles);

    const attachOnDemandChildren = (nodes: DataNode[]): DataNode[] =>
      nodes.map((node) => {
        const dirPath = node.key as string;
        const childFiles = onDemandMap[dirPath];
        if (childFiles) {
          const childNodes = filesToNodes(childFiles);
          return {
            ...node,
            children: attachOnDemandChildren(childNodes),
          };
        }
        return node;
      });

    return attachOnDemandChildren(rootNodes);
  }, [rootFiles, onDemandMap]);

  return {
    treeData,
    isLoading,
    isFetching,
    loadDirectory,
  };
}
