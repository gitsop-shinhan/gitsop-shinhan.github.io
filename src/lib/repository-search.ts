import type { QueryClient } from '@tanstack/react-query';
import {
  getApiClient,
  getGitGroupGroupIdProjects,
  getGitGroups,
  getGitGroupsGroupId,
  getGitSearch,
} from '@/services/apis';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';

const DEFAULT_STALE_TIME_MS = 0;
const DEFAULT_CONCURRENCY = 4;

export type RepositorySearchSectionKey = 'groups' | 'subGroups' | 'repositories';

export type RepositorySearchRootGroupItem = {
  id: number;
  name: string;
};

export type RepositorySearchSubGroupItem = {
  id: number;
  name: string;
  rootGroupId: number;
  rootGroupName: string;
};

export type RepositorySearchItem = {
  id: number;
  name: string;
  rootGroupName: string;
  subGroupName: string;
  description: string;
  createdAt: string;
  lastActivityAt: string;
};

export type RepositorySearchSnapshot = {
  rootGroups: RepositorySearchRootGroupItem[];
  subGroups: RepositorySearchSubGroupItem[];
  repositories: RepositorySearchItem[];
};

export type RepositorySearchSnapshotPhase = 'root' | 'partial' | 'full';

export type RepositorySearchSnapshotResult = {
  snapshot: RepositorySearchSnapshot;
  phase: RepositorySearchSnapshotPhase;
};

export type RepositorySearchDrillDownTarget =
  | { level: 'rootGroup'; rootGroupId: number; rootGroupName: string }
  | {
      level: 'subGroup';
      rootGroupId: number;
      rootGroupName: string;
      subGroupId: number;
      subGroupName: string;
    };

export type RepositorySearchSelectableItem =
  | ({ type: 'rootGroup' } & RepositorySearchRootGroupItem)
  | ({ type: 'subGroup' } & RepositorySearchSubGroupItem)
  | ({ type: 'repository' } & RepositorySearchItem);

export type RepositorySearchGroupResultItem =
  | ({ type: 'rootGroup' } & RepositorySearchRootGroupItem)
  | ({ type: 'subGroup' } & RepositorySearchSubGroupItem);

export type RepositorySearchResults = {
  groups: RepositorySearchGroupResultItem[];
  repositories: RepositorySearchItem[];
};

export type RepositorySearchDataActions = {
  preloadRootSnapshot: () => Promise<RepositorySearchSnapshotResult>;
  preloadDrillDownSnapshot: (
    target: RepositorySearchDrillDownTarget,
  ) => Promise<RepositorySearchSnapshotResult>;
  preloadFullSnapshot: () => Promise<RepositorySearchSnapshotResult>;
  search: (query: string) => Promise<RepositorySearchResults>;
};

type CreateRepositorySearchDataActionsParams = {
  organizationCode: string;
  queryClient: QueryClient;
  staleTimeMs?: number;
  concurrency?: number;
};

const toNumber = (value: string | number | undefined | null): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const normalizeName = (value: string | undefined | null): string => {
  return (value ?? '').trim();
};

const runWithConcurrency = async (
  tasks: Array<() => Promise<void>>,
  limit: number,
) => {
  const concurrency = Math.max(1, Math.min(limit, tasks.length || 1));
  let currentIndex = 0;

  const workers = Array.from({ length: concurrency }, async () => {
    while (currentIndex < tasks.length) {
      const taskIndex = currentIndex;
      currentIndex += 1;
      await tasks[taskIndex]();
    }
  });

  await Promise.all(workers);
};

const createRepositoryKey = (
  item: RepositorySearchItem,
): string => {
  if (item.id > 0) {
    return `id:${item.id}`;
  }

  return `${item.rootGroupName}/${item.subGroupName || '-'}:${item.name}`;
};

const shouldReplaceRepositoryItem = (
  current: RepositorySearchItem | undefined,
  next: RepositorySearchItem,
): boolean => {
  if (!current) {
    return true;
  }

  // Prefer the more specific subgroup path over the root-only path.
  if (!current.subGroupName && next.subGroupName) {
    return true;
  }

  return false;
};

const upsertRepositoryItem = (
  repositoryMap: Map<string, RepositorySearchItem>,
  item: RepositorySearchItem,
) => {
  const key = createRepositoryKey(item);
  const current = repositoryMap.get(key);

  if (shouldReplaceRepositoryItem(current, item)) {
    repositoryMap.set(key, item);
  }
};

const normalizeSearchKeyword = (value: string): string => value.trim().toLowerCase();

const getSearchMatchPriority = (name: string, keyword: string): number | null => {
  const normalizedName = name.trim().toLowerCase();

  if (!keyword || !normalizedName.includes(keyword)) {
    return null;
  }

  if (normalizedName === keyword) {
    return 0;
  }

  if (normalizedName.startsWith(keyword)) {
    return 1;
  }

  return 2;
};

const sortBySearchPriority = <T,>(
  items: T[],
  keyword: string,
  getName: (item: T) => string,
  getSortKey: (item: T) => string,
): T[] => {
  return [...items].sort((left, right) => {
    const leftPriority = getSearchMatchPriority(getName(left), keyword) ?? Number.MAX_SAFE_INTEGER;
    const rightPriority = getSearchMatchPriority(getName(right), keyword) ?? Number.MAX_SAFE_INTEGER;

    if (leftPriority !== rightPriority) {
      return leftPriority - rightPriority;
    }

    const nameCompare = getName(left).localeCompare(getName(right));
    if (nameCompare !== 0) {
      return nameCompare;
    }

    return getSortKey(left).localeCompare(getSortKey(right));
  });
};

const sortGroupSearchResults = (
  groups: RepositorySearchGroupResultItem[],
  keyword: string,
): RepositorySearchGroupResultItem[] => {
  return [...groups].sort((left, right) => {
    const leftPriority = getSearchMatchPriority(left.name, keyword) ?? Number.MAX_SAFE_INTEGER;
    const rightPriority = getSearchMatchPriority(right.name, keyword) ?? Number.MAX_SAFE_INTEGER;

    if (leftPriority !== rightPriority) {
      return leftPriority - rightPriority;
    }

    const typeCompare = (left.type === 'rootGroup' ? 0 : 1) - (right.type === 'rootGroup' ? 0 : 1);
    if (typeCompare !== 0) {
      return typeCompare;
    }

    const nameCompare = left.name.localeCompare(right.name);
    if (nameCompare !== 0) {
      return nameCompare;
    }

    const leftSortKey = left.type === 'rootGroup'
      ? left.name
      : `${left.rootGroupName}/${left.name}`;
    const rightSortKey = right.type === 'rootGroup'
      ? right.name
      : `${right.rootGroupName}/${right.name}`;

    return leftSortKey.localeCompare(rightSortKey);
  });
};

const sortRepositorySearchResults = (
  repositories: RepositorySearchItem[],
  keyword: string,
): RepositorySearchItem[] => {
  return sortBySearchPriority(
    repositories,
    keyword,
    (item) => item.name,
    (item) => `${item.rootGroupName}/${item.subGroupName}/${item.name}`,
  );
};

const splitNamespaceSegments = (
  namespaceLabel?: string | null,
  delimiter = '/',
): string[] => {
  return (namespaceLabel ?? '')
    .split(delimiter)
    .map((segment) => normalizeName(segment))
    .filter(Boolean);
};

const resolveProjectDisplayPath = (
  project: Awaited<ReturnType<typeof getGitSearch>>['result'] extends infer Result
    ? Result extends { projects?: infer Projects }
      ? Projects extends Array<infer Project>
        ? Project
        : never
      : never
    : never,
): {
  rootGroupName: string;
  subGroupName: string;
  projectName: string;
} => {
  const displaySegments = splitNamespaceSegments(project?.name_with_namespace, ' / ');
  const pathSegments = splitNamespaceSegments(project?.path_with_namespace, '/');
  const displayProjectName = displaySegments.pop() ?? '';
  const pathProjectName = pathSegments.pop() ?? '';

  const rootGroupName = displaySegments[0] ?? pathSegments[0] ?? '';
  const subGroupName = displaySegments[1] ?? pathSegments[1] ?? '';
  const projectName = normalizeName(project?.name) || displayProjectName || pathProjectName;

  return {
    rootGroupName,
    subGroupName,
    projectName,
  };
};

const mapGitSearchResponseToResults = (
  response: Awaited<ReturnType<typeof getGitSearch>>,
  rootGroups: RepositorySearchRootGroupItem[],
  query: string,
): RepositorySearchResults => {
  const rootGroupMap = new Map<number, RepositorySearchRootGroupItem>();
  const groupResults: RepositorySearchGroupResultItem[] = [];
  const repositoryMap = new Map<string, RepositorySearchItem>();

  rootGroups.forEach((group) => {
    rootGroupMap.set(group.id, group);
  });

  (response?.result?.groups ?? []).forEach((group) => {
    const id = toNumber(group.id);
    const name = normalizeName(group.name);

    if (!id || !name) {
      return;
    }

    const nextRootGroup = { id, name };
    rootGroupMap.set(id, nextRootGroup);
    groupResults.push({ type: 'rootGroup', ...nextRootGroup });
  });

  (response?.result?.subgroups ?? []).forEach((subGroup) => {
    const id = toNumber(subGroup.id);
    const rootGroupId = toNumber(subGroup.parent_id);
    const name = normalizeName(subGroup.name);
    const rootGroupName = rootGroupId
      ? normalizeName(rootGroupMap.get(rootGroupId)?.name)
      : '';

    if (!id || !rootGroupId || !name || !rootGroupName) {
      return;
    }

    groupResults.push({
      type: 'subGroup',
      id,
      name,
      rootGroupId,
      rootGroupName,
    });
  });

  (response?.result?.projects ?? []).forEach((project) => {
    const id = toNumber(project.id) ?? 0;
    const { rootGroupName: displayRootGroupName, subGroupName: displaySubGroupName, projectName } =
      resolveProjectDisplayPath(project);
    const namespaceParentId = toNumber(project.namespace?.parent_id);
    const namespaceName = normalizeName(project.namespace?.name);

    let rootGroupName = displayRootGroupName;
    let subGroupName = displaySubGroupName;

    if (!rootGroupName && namespaceParentId) {
      rootGroupName = normalizeName(rootGroupMap.get(namespaceParentId)?.name);
    }

    if (!rootGroupName && namespaceName) {
      rootGroupName = namespaceName;
    }

    if (!subGroupName && namespaceParentId && namespaceName) {
      subGroupName = namespaceName;
    }

    if (!projectName || !rootGroupName) {
      return;
    }

    upsertRepositoryItem(repositoryMap, {
      id,
      name: projectName,
      rootGroupName,
      subGroupName,
      description: project.description ?? '',
      createdAt: project.created_at ?? '',
      lastActivityAt: project.last_activity_at ?? '',
    });
  });

  const keyword = normalizeSearchKeyword(query);

  return {
    groups: sortGroupSearchResults(groupResults, keyword),
    repositories: sortRepositorySearchResults(
      Array.from(repositoryMap.values()),
      keyword,
    ),
  };
};

const fetchRootGroups = async ({
  organizationCode,
  queryClient,
  staleTimeMs,
}: {
  organizationCode: string;
  queryClient: QueryClient;
  staleTimeMs: number;
}): Promise<RepositorySearchRootGroupItem[]> => {
  const rootGroupsResponse = await queryClient.fetchQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'gitGroups'),
    queryFn: () => getGitGroups(getApiClient(), { pathParams: {} }),
    staleTime: staleTimeMs,
  });

  return (rootGroupsResponse?.result?.groups ?? [])
    .map((group) => {
      const id = toNumber(group.id);
      const name = normalizeName(group.name);

      if (!id || !name) {
        return null;
      }

      return { id, name };
    })
    .filter((group): group is RepositorySearchRootGroupItem => group !== null)
    .sort((a, b) => a.name.localeCompare(b.name));
};

const createRootOnlySnapshot = (
  rootGroups: RepositorySearchRootGroupItem[],
): RepositorySearchSnapshot => {
  return {
    rootGroups,
    subGroups: [],
    repositories: [],
  };
};

const sortSnapshot = (
  snapshot: RepositorySearchSnapshot,
): RepositorySearchSnapshot => ({
  rootGroups: [...snapshot.rootGroups].sort((a, b) => a.name.localeCompare(b.name)),
  subGroups: [...snapshot.subGroups].sort((a, b) =>
    `${a.rootGroupName}/${a.name}`.localeCompare(`${b.rootGroupName}/${b.name}`),
  ),
  repositories: [...snapshot.repositories].sort((a, b) =>
    `${a.rootGroupName}/${a.subGroupName}/${a.name}`.localeCompare(
      `${b.rootGroupName}/${b.subGroupName}/${b.name}`,
    ),
  ),
});

const mergeRepositorySearchSnapshot = (
  baseSnapshot: RepositorySearchSnapshot,
  nextPartialSnapshot: Partial<RepositorySearchSnapshot>,
): RepositorySearchSnapshot => {
  const rootGroupMap = new Map<number, RepositorySearchRootGroupItem>();
  const subGroupMap = new Map<string, RepositorySearchSubGroupItem>();
  const repositoryMap = new Map<string, RepositorySearchItem>();

  baseSnapshot.rootGroups.forEach((group) => {
    rootGroupMap.set(group.id, group);
  });
  (nextPartialSnapshot.rootGroups ?? []).forEach((group) => {
    rootGroupMap.set(group.id, group);
  });

  baseSnapshot.subGroups.forEach((group) => {
    subGroupMap.set(`${group.rootGroupId}:${group.id}`, group);
  });
  (nextPartialSnapshot.subGroups ?? []).forEach((group) => {
    subGroupMap.set(`${group.rootGroupId}:${group.id}`, group);
  });

  baseSnapshot.repositories.forEach((repository) => {
    upsertRepositoryItem(repositoryMap, repository);
  });
  (nextPartialSnapshot.repositories ?? []).forEach((repository) => {
    upsertRepositoryItem(repositoryMap, repository);
  });

  return sortSnapshot({
    rootGroups: Array.from(rootGroupMap.values()),
    subGroups: Array.from(subGroupMap.values()),
    repositories: Array.from(repositoryMap.values()),
  });
};

const fetchGroupProjectsSnapshotItems = async ({
  organizationCode,
  queryClient,
  staleTimeMs,
  groupId,
  rootGroupName,
  subGroupName,
}: {
  organizationCode: string;
  queryClient: QueryClient;
  staleTimeMs: number;
  groupId: number;
  rootGroupName: string;
  subGroupName: string;
}): Promise<RepositorySearchItem[]> => {
  const response = await queryClient.fetchQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'gitProjects', groupId),
    queryFn: () =>
      getGitGroupGroupIdProjects(getApiClient(), {
        pathParams: { groupId },
      }),
    staleTime: staleTimeMs,
  }).catch(() => null);

  return (response?.result?.projects ?? [])
    .map((project) => {
      const id = toNumber(project.id) ?? 0;
      const name = normalizeName(project.name);

      if (!name) {
        return null;
      }

      return {
        id,
        name,
        rootGroupName,
        subGroupName,
        description: project.description ?? '',
        createdAt: project.created_at ?? '',
        lastActivityAt: project.last_activity_at ?? '',
      } satisfies RepositorySearchItem;
    })
    .filter((project): project is RepositorySearchItem => project !== null);
};

const fetchRootGroupSubGroups = async ({
  organizationCode,
  queryClient,
  staleTimeMs,
  rootGroupId,
  rootGroupName,
}: {
  organizationCode: string;
  queryClient: QueryClient;
  staleTimeMs: number;
  rootGroupId: number;
  rootGroupName: string;
}): Promise<RepositorySearchSubGroupItem[]> => {
  const response = await queryClient.fetchQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'gitSubGroups', rootGroupId),
    queryFn: () =>
      getGitGroupsGroupId(getApiClient(), {
        pathParams: { groupId: rootGroupId },
      }),
    staleTime: staleTimeMs,
  }).catch(() => null);

  return (response?.result?.subgroups ?? [])
    .map((subGroup) => {
      const id = toNumber(subGroup.id);
      const name = normalizeName(subGroup.name);

      if (!id || !name) {
        return null;
      }

      return {
        id,
        name,
        rootGroupId,
        rootGroupName,
      } satisfies RepositorySearchSubGroupItem;
    })
    .filter((subGroup): subGroup is RepositorySearchSubGroupItem => subGroup !== null);
};

const buildFullRepositorySearchSnapshot = async ({
  organizationCode,
  queryClient,
  staleTimeMs,
  concurrency,
  rootGroups,
}: {
  organizationCode: string;
  queryClient: QueryClient;
  staleTimeMs: number;
  concurrency: number;
  rootGroups: RepositorySearchRootGroupItem[];
}): Promise<RepositorySearchSnapshot> => {
  const rootGroupMap = new Map<number, RepositorySearchRootGroupItem>();
  const subGroupMap = new Map<string, RepositorySearchSubGroupItem>();
  const repositoryMap = new Map<string, RepositorySearchItem>();

  rootGroups.forEach((group) => rootGroupMap.set(group.id, group));

  const rootTasks = rootGroups.map((rootGroup) => async () => {
    const [subGroupsResponse, rootProjectsResponse] = await Promise.all([
      queryClient.fetchQuery({
        queryKey: buildOrganizationQueryKey(organizationCode, 'gitSubGroups', rootGroup.id),
        queryFn: () =>
          getGitGroupsGroupId(getApiClient(), {
            pathParams: { groupId: rootGroup.id },
          }),
        staleTime: staleTimeMs,
      }).catch(() => null),
      queryClient.fetchQuery({
        queryKey: buildOrganizationQueryKey(organizationCode, 'gitProjects', rootGroup.id),
        queryFn: () =>
          getGitGroupGroupIdProjects(getApiClient(), {
            pathParams: { groupId: rootGroup.id },
          }),
        staleTime: staleTimeMs,
      }).catch(() => null),
    ]);

    const rootProjects = (rootProjectsResponse?.result?.projects ?? [])
      .map((project) => {
        const id = toNumber(project.id) ?? 0;
        const name = normalizeName(project.name);
        if (!name) {
          return null;
        }

        return {
          id,
          name,
          rootGroupName: rootGroup.name,
          subGroupName: '',
          description: project.description ?? '',
          createdAt: project.created_at ?? '',
          lastActivityAt: project.last_activity_at ?? '',
        } satisfies RepositorySearchItem;
      })
      .filter((project): project is RepositorySearchItem => project !== null);

    rootProjects.forEach((project) => {
      upsertRepositoryItem(repositoryMap, project);
    });

    const subGroups = (subGroupsResponse?.result?.subgroups ?? [])
      .map((subGroup) => {
        const id = toNumber(subGroup.id);
        const name = normalizeName(subGroup.name);

        if (!id || !name) {
          return null;
        }

        return {
          id,
          name,
          rootGroupId: rootGroup.id,
          rootGroupName: rootGroup.name,
        } satisfies RepositorySearchSubGroupItem;
      })
      .filter((subGroup): subGroup is RepositorySearchSubGroupItem => subGroup !== null);

    subGroups.forEach((subGroup) => {
      subGroupMap.set(`${subGroup.rootGroupId}:${subGroup.id}`, subGroup);
    });

    const subGroupProjectTasks = subGroups.map((subGroup) => async () => {
      const subProjectsResponse = await queryClient.fetchQuery({
        queryKey: buildOrganizationQueryKey(organizationCode, 'gitProjects', subGroup.id),
        queryFn: () =>
          getGitGroupGroupIdProjects(getApiClient(), {
            pathParams: { groupId: subGroup.id },
          }),
        staleTime: staleTimeMs,
      }).catch(() => null);

      const subProjects = (subProjectsResponse?.result?.projects ?? [])
        .map((project) => {
          const id = toNumber(project.id) ?? 0;
          const name = normalizeName(project.name);
          if (!name) {
            return null;
          }

          return {
            id,
            name,
            rootGroupName: rootGroup.name,
            subGroupName: subGroup.name,
            description: project.description ?? '',
            createdAt: project.created_at ?? '',
            lastActivityAt: project.last_activity_at ?? '',
          } satisfies RepositorySearchItem;
        })
        .filter((project): project is RepositorySearchItem => project !== null);

      subProjects.forEach((project) => {
        upsertRepositoryItem(repositoryMap, project);
      });
    });

    await runWithConcurrency(subGroupProjectTasks, concurrency);
  });

  await runWithConcurrency(rootTasks, concurrency);

  return {
    rootGroups: Array.from(rootGroupMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    ),
    subGroups: Array.from(subGroupMap.values()).sort((a, b) =>
      `${a.rootGroupName}/${a.name}`.localeCompare(`${b.rootGroupName}/${b.name}`),
    ),
    repositories: Array.from(repositoryMap.values()).sort((a, b) =>
      `${a.rootGroupName}/${a.subGroupName}/${a.name}`.localeCompare(
        `${b.rootGroupName}/${b.subGroupName}/${b.name}`,
      ),
    ),
  };
};

export const searchRepositorySnapshot = (
  snapshot: RepositorySearchSnapshot,
  query: string,
): RepositorySearchResults => {
  const keyword = normalizeSearchKeyword(query);

  if (!keyword) {
    return {
      groups: [],
      repositories: [],
    };
  }

  const groupCandidates: RepositorySearchGroupResultItem[] = [
    ...snapshot.rootGroups.map((group) => ({ type: 'rootGroup' as const, ...group })),
    ...snapshot.subGroups.map((group) => ({ type: 'subGroup' as const, ...group })),
  ];

  const groups = sortGroupSearchResults([...groupCandidates.filter(
    (item) => (getSearchMatchPriority(item.name, keyword) ?? -1) >= 0,
  )], keyword);

  const repositories = sortRepositorySearchResults(
    snapshot.repositories.filter((item) => (getSearchMatchPriority(item.name, keyword) ?? -1) >= 0),
    keyword,
  );

  return {
    groups,
    repositories,
  };
};

export const getRepositorySearchGroupCountKey = (
  item: RepositorySearchGroupResultItem,
): string => {
  return item.type === 'rootGroup'
    ? `root:${item.name}`
    : `sub:${item.rootGroupName}/${item.name}`;
};

export const createRepositorySearchDataActions = ({
  organizationCode,
  queryClient,
  staleTimeMs = DEFAULT_STALE_TIME_MS,
  concurrency = DEFAULT_CONCURRENCY,
}: CreateRepositorySearchDataActionsParams): RepositorySearchDataActions => {
  let rootLoadingPromise: Promise<RepositorySearchSnapshot> | null = null;
  let fullLoadingPromise: Promise<RepositorySearchSnapshot> | null = null;
  let snapshotLoadingPhase: RepositorySearchSnapshotPhase | null = null;
  let rootSnapshot: RepositorySearchSnapshot | null = null;
  let fullSnapshot: RepositorySearchSnapshot | null = null;
  const rootGroupDrillDownPromises = new Map<number, Promise<RepositorySearchSnapshot>>();
  const subGroupDrillDownPromises = new Map<number, Promise<RepositorySearchSnapshot>>();
  const loadedRootGroupIds = new Set<number>();
  const loadedSubGroupIds = new Set<number>();

  const loadRootSnapshot = async (): Promise<RepositorySearchSnapshotResult> => {
    if (fullSnapshot) {
      return {
        snapshot: fullSnapshot,
        phase: 'full',
      };
    }

    if (rootSnapshot) {
      return {
        snapshot: rootSnapshot,
        phase: snapshotLoadingPhase ?? 'root',
      };
    }

    if (!rootLoadingPromise) {
      rootLoadingPromise = fetchRootGroups({
        organizationCode,
        queryClient,
        staleTimeMs,
      }).then((rootGroups) => {
        const nextRootSnapshot = createRootOnlySnapshot(rootGroups);
        rootSnapshot = nextRootSnapshot;
        snapshotLoadingPhase = 'root';
        return nextRootSnapshot;
      }).finally(() => {
        rootLoadingPromise = null;
      });
    }

    const snapshot = await rootLoadingPromise;
    return {
      snapshot,
      phase: 'root',
    };
  };

  const loadRootGroupDrillDownSnapshot = async ({
    rootGroupId,
    rootGroupName,
  }: Extract<RepositorySearchDrillDownTarget, { level: 'rootGroup' }>): Promise<RepositorySearchSnapshotResult> => {
    if (fullSnapshot) {
      return {
        snapshot: fullSnapshot,
        phase: 'full',
      };
    }

    if (loadedRootGroupIds.has(rootGroupId) && rootSnapshot) {
      return {
        snapshot: rootSnapshot,
        phase: snapshotLoadingPhase ?? 'partial',
      };
    }

    const existingPromise = rootGroupDrillDownPromises.get(rootGroupId);
    if (existingPromise) {
      const snapshot = await existingPromise;
      return {
        snapshot,
        phase: snapshotLoadingPhase ?? 'partial',
      };
    }

    const loadingPromise = (async () => {
      const baseSnapshot = (await loadRootSnapshot()).snapshot;
      const [subGroups, repositories] = await Promise.all([
        fetchRootGroupSubGroups({
          organizationCode,
          queryClient,
          staleTimeMs,
          rootGroupId,
          rootGroupName,
        }),
        fetchGroupProjectsSnapshotItems({
          organizationCode,
          queryClient,
          staleTimeMs,
          groupId: rootGroupId,
          rootGroupName,
          subGroupName: '',
        }),
      ]);

      const nextSnapshot = mergeRepositorySearchSnapshot(rootSnapshot ?? baseSnapshot, {
        subGroups,
        repositories,
      });

      rootSnapshot = nextSnapshot;
      snapshotLoadingPhase = 'partial';
      loadedRootGroupIds.add(rootGroupId);

      return nextSnapshot;
    })().finally(() => {
      rootGroupDrillDownPromises.delete(rootGroupId);
    });

    rootGroupDrillDownPromises.set(rootGroupId, loadingPromise);

    const snapshot = await loadingPromise;
    return {
      snapshot,
      phase: 'partial',
    };
  };

  const loadSubGroupDrillDownSnapshot = async ({
    rootGroupId,
    rootGroupName,
    subGroupId,
    subGroupName,
  }: Extract<RepositorySearchDrillDownTarget, { level: 'subGroup' }>): Promise<RepositorySearchSnapshotResult> => {
    if (fullSnapshot) {
      return {
        snapshot: fullSnapshot,
        phase: 'full',
      };
    }

    if (loadedSubGroupIds.has(subGroupId) && rootSnapshot) {
      return {
        snapshot: rootSnapshot,
        phase: snapshotLoadingPhase ?? 'partial',
      };
    }

    const existingPromise = subGroupDrillDownPromises.get(subGroupId);
    if (existingPromise) {
      const snapshot = await existingPromise;
      return {
        snapshot,
        phase: snapshotLoadingPhase ?? 'partial',
      };
    }

    const loadingPromise = (async () => {
      await loadRootGroupDrillDownSnapshot({
        level: 'rootGroup',
        rootGroupId,
        rootGroupName,
      });

      const repositories = await fetchGroupProjectsSnapshotItems({
        organizationCode,
        queryClient,
        staleTimeMs,
        groupId: subGroupId,
        rootGroupName,
        subGroupName,
      });

      const nextSnapshot = mergeRepositorySearchSnapshot(
        rootSnapshot ?? createRootOnlySnapshot([]),
        { repositories },
      );

      rootSnapshot = nextSnapshot;
      snapshotLoadingPhase = 'partial';
      loadedSubGroupIds.add(subGroupId);

      return nextSnapshot;
    })().finally(() => {
      subGroupDrillDownPromises.delete(subGroupId);
    });

    subGroupDrillDownPromises.set(subGroupId, loadingPromise);

    const snapshot = await loadingPromise;
    return {
      snapshot,
      phase: 'partial',
    };
  };

  const loadFullSnapshot = async (
    rootGroups?: RepositorySearchRootGroupItem[],
  ): Promise<RepositorySearchSnapshotResult> => {
    if (fullSnapshot) {
      return {
        snapshot: fullSnapshot,
        phase: 'full',
      };
    }

    if (!fullLoadingPromise) {
      fullLoadingPromise = (async () => {
        const nextRootGroups = rootGroups
          ?? rootSnapshot?.rootGroups
          ?? (await loadRootSnapshot()).snapshot.rootGroups;

        const nextFullSnapshot = await buildFullRepositorySearchSnapshot({
          organizationCode,
          queryClient,
          staleTimeMs,
          concurrency,
          rootGroups: nextRootGroups,
        });

        fullSnapshot = nextFullSnapshot;
        rootSnapshot = createRootOnlySnapshot(nextFullSnapshot.rootGroups);
        snapshotLoadingPhase = 'full';
        nextFullSnapshot.rootGroups.forEach((group) => {
          loadedRootGroupIds.add(group.id);
        });
        nextFullSnapshot.subGroups.forEach((group) => {
          loadedSubGroupIds.add(group.id);
        });

        return nextFullSnapshot;
      })().finally(() => {
        fullLoadingPromise = null;
      });
    }

    const snapshot = await fullLoadingPromise;
    return {
      snapshot,
      phase: 'full',
    };
  };

  const preloadRootSnapshot = async (): Promise<RepositorySearchSnapshotResult> => {
    return loadRootSnapshot();
  };

  const preloadDrillDownSnapshot = async (
    target: RepositorySearchDrillDownTarget,
  ): Promise<RepositorySearchSnapshotResult> => {
    if (target.level === 'rootGroup') {
      return loadRootGroupDrillDownSnapshot(target);
    }

    return loadSubGroupDrillDownSnapshot(target);
  };

  const preloadFullSnapshot = async (): Promise<RepositorySearchSnapshotResult> =>
    loadFullSnapshot();

  const search = async (query: string): Promise<RepositorySearchResults> => {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      return {
        groups: [],
        repositories: [],
      };
    }

    const rootSnapshotResult = await loadRootSnapshot();
    const response = await queryClient.fetchQuery({
      queryKey: buildOrganizationQueryKey(organizationCode, 'gitSearch', normalizedQuery),
      queryFn: () =>
        getGitSearch(getApiClient(), {
          pathParams: {},
          query: { search: normalizedQuery },
        }),
      staleTime: staleTimeMs,
    });

    const results = mapGitSearchResponseToResults(
      response,
      rootSnapshotResult.snapshot.rootGroups,
      normalizedQuery,
    );

    return results;
  };

  return {
    preloadRootSnapshot,
    preloadDrillDownSnapshot,
    preloadFullSnapshot,
    search,
  };
};
