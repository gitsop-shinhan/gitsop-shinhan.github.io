import type { QueryClient } from '@tanstack/react-query';
import type { RepositorySearchItem } from '@/lib/repository-search';
import { resolveProjectOptionLabel } from '@/lib/projects/project-display';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';
import { recentRepositories, searchRepositories } from '@/demo/repositories';
import { projects as demoProjects } from '@/demo/projects';
import { fetchPmsProjects, type PmsProjectItem } from '@/services/pms-api';

const DEFAULT_STALE_TIME_MS = 0;

export type HeaderSearchRepositoryItem = RepositorySearchItem;
export type HeaderSearchProjectItem = {
  id: number;
  name: string;
  updatedAt?: string;
};

export type HeaderSearchSelectableItem =
  | ({ type: 'repository' } & HeaderSearchRepositoryItem)
  | ({ type: 'project' } & HeaderSearchProjectItem);

export type HeaderSearchRecentItems = {
  repositories: HeaderSearchRepositoryItem[];
  projects: HeaderSearchProjectItem[];
};

export type HeaderSearchResults = HeaderSearchRecentItems;

export type HeaderSearchDataActions = {
  loadRecentItems: () => Promise<HeaderSearchRecentItems>;
  warmupSearchSources: () => Promise<void>;
  search: (query: string) => Promise<HeaderSearchResults>;
};

export type AppHeaderSearchActions = HeaderSearchDataActions & {
  onSelectItem: (item: HeaderSearchSelectableItem) => void;
};

type CreateAppHeaderSearchActionsParams = {
  organizationCode: string;
  queryClient: QueryClient;
  navigate: (href: string) => void;
};

const encodePathSegment = (value: string): string => encodeURIComponent(value);

const toRepositoryItem = (repo: typeof recentRepositories[number]): HeaderSearchRepositoryItem => ({
  id: repo.id,
  name: repo.name,
  rootGroupName: repo.parentGroupNm,
  subGroupName: repo.groupNm,
  description: repo.description,
  createdAt: repo.created_at,
  lastActivityAt: repo.last_activity_at,
});

const normalizeKeyword = (value: string): string => value.trim().toLowerCase();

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

const sortProjectsBySearchPriority = (
  projects: PmsProjectItem[],
  keyword: string,
): HeaderSearchProjectItem[] => {
  return projects
    .map((project) => ({
      id: project.pmsId,
      name: resolveProjectOptionLabel(project),
      updatedAt: project.updatedAt,
    }))
    .filter((project) => (getSearchMatchPriority(project.name, keyword) ?? -1) >= 0)
    .sort((left, right) => {
      const leftPriority = getSearchMatchPriority(left.name, keyword) ?? Number.MAX_SAFE_INTEGER;
      const rightPriority = getSearchMatchPriority(right.name, keyword) ?? Number.MAX_SAFE_INTEGER;

      if (leftPriority !== rightPriority) {
        return leftPriority - rightPriority;
      }

      const nameCompare = left.name.localeCompare(right.name);
      if (nameCompare !== 0) {
        return nameCompare;
      }

      return left.id - right.id;
    });
};

export const createAppHeaderSearchActions = ({
  organizationCode,
  queryClient,
  navigate,
}: CreateAppHeaderSearchActionsParams): AppHeaderSearchActions => {
  const projectKanbanPath = `/og/${encodePathSegment(organizationCode)}/projects/kanban`;
  const loadApprovedProjects = async (query?: string): Promise<PmsProjectItem[]> => {
    const normalizedProjectName = query?.trim() ?? '';
    const projects = await queryClient.fetchQuery({
      queryKey: ['pms-projects', 'header-search', organizationCode, normalizedProjectName],
      queryFn: () => (
        normalizedProjectName
          ? fetchPmsProjects('APPROVED', { projectName: normalizedProjectName })
          : fetchPmsProjects('APPROVED')
      ),
      staleTime: DEFAULT_STALE_TIME_MS,
    });

    return projects.filter((project) => project.status === 'APPROVED' && project.pmsId > 0);
  };

  return {
    loadRecentItems: async () => ({
      repositories: recentRepositories.map(toRepositoryItem),
      projects: demoProjects.filter(project => project.pmsCode === 'DESIGN').map(project => ({
        id: project.pmsId,
        name: project.pmsName,
        updatedAt: project.updatedAt,
      })),
    }),
    warmupSearchSources: async () => {
      await Promise.allSettled([loadApprovedProjects()]);
    },
    search: async (query) => {
      const keyword = normalizeKeyword(query);
      if (!keyword) {
        return {
          repositories: [],
          projects: [],
        };
      }

      const approvedProjects = await loadApprovedProjects(query);
      return {
        repositories: searchRepositories(keyword).map(toRepositoryItem),
        projects: sortProjectsBySearchPriority(approvedProjects, keyword),
      };
    },
    onSelectItem: (item) => {
      if (item.type === 'project') {
        navigate(`${projectKanbanPath}?projectId=${encodeURIComponent(String(item.id))}`);
        return;
      }

      navigate(buildRepositoryBasePath({
        organizationCode,
        mainCode: item.rootGroupName,
        subCode: item.subGroupName,
        repoCode: item.name,
      }));
    },
  };
};
