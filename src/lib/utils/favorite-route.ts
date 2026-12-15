import type { FavoriteType, NormalizedProject } from '@/types/project';
import { buildGroupBrowsePath } from '@/lib/utils/group-route';
import { buildRepoBasePath } from '@/lib/utils/repo-route';
import { NO_SUBGROUP_ROUTE_SEGMENT } from '@/lib/utils/repository-path';

export type FavoriteRouteInfo =
  | {
    kind: 'root';
    mainCode: string;
  }
  | {
    kind: 'sub';
    mainCode: string;
    subCode: string;
  }
  | {
    kind: 'repo';
    mainCode: string;
    subCode: string;
    repoCode: string;
  };

export type FavoriteProjectRoute = Pick<NormalizedProject, 'name' | 'parentGroupNm' | 'groupNm' | 'favoriteType'> & {
  favoriteRoute: FavoriteRouteInfo;
};

type FavoriteRouteSource = {
  projectNm?: string;
  gitPrjNm?: string;
};

type FavoriteRouteResolution = FavoriteProjectRoute;

const normalizeText = (value?: string | null) => value?.trim() ?? '';

const isRepositoryLikeName = (value: string) => value.includes('-');

export const buildFavoritePath = (
  project: Pick<NormalizedProject, 'name' | 'parentGroupNm' | 'groupNm' | 'favoriteType'>,
) => {
  const favoriteType = project.favoriteType ?? 'repo';

  if (favoriteType === 'root') {
    return project.name;
  }

  if (favoriteType === 'sub') {
    return [project.parentGroupNm, project.name].filter(Boolean).join('/');
  }

  return [project.parentGroupNm, project.groupNm, project.name].filter(Boolean).join('/');
};

export const resolveFavoriteRoute = (
  item: FavoriteRouteSource,
): FavoriteRouteResolution => {
  const gitPrjNm = normalizeText(item.gitPrjNm);
  const projectName = normalizeText(item.projectNm);
  const parts = gitPrjNm
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    const rootName = projectName || parts[0] || '';
    return {
      name: rootName,
      parentGroupNm: rootName,
      groupNm: '',
      favoriteType: 'root',
      favoriteRoute: {
        kind: 'root',
        mainCode: rootName,
      },
    };
  }

  if (parts.length === 2) {
    const [mainCode = '', secondSegment = ''] = parts;

    // Legacy root-group favorites were stored as "root/root".
    if (projectName && mainCode === secondSegment && secondSegment === projectName) {
      return {
        name: projectName,
        parentGroupNm: projectName,
        groupNm: '',
        favoriteType: 'root',
        favoriteRoute: {
          kind: 'root',
          mainCode: projectName,
        },
      };
    }

    const resolvedName = projectName || secondSegment;

    // 2-segment favorites are ambiguous, so rely on the repository naming rule.
    if (isRepositoryLikeName(resolvedName)) {
      return {
        name: resolvedName,
        parentGroupNm: mainCode,
        groupNm: '',
        favoriteType: 'repo',
        favoriteRoute: {
          kind: 'repo',
          mainCode,
          subCode: NO_SUBGROUP_ROUTE_SEGMENT,
          repoCode: secondSegment || resolvedName,
        },
      };
    }

    return {
      name: resolvedName,
      parentGroupNm: mainCode,
      groupNm: secondSegment,
      favoriteType: 'sub',
      favoriteRoute: {
        kind: 'sub',
        mainCode,
        subCode: secondSegment || resolvedName,
      },
    };
  }

  const mainCode = parts[0] ?? '';
  const subCode = parts[1] ?? NO_SUBGROUP_ROUTE_SEGMENT;
  const repoCode = parts[parts.length - 1] ?? projectName;

  return {
    name: projectName || repoCode || '',
    parentGroupNm: mainCode,
    groupNm: subCode,
    favoriteType: 'repo',
    favoriteRoute: {
      kind: 'repo',
      mainCode,
      subCode: subCode || NO_SUBGROUP_ROUTE_SEGMENT,
      repoCode: repoCode || projectName,
    },
  };
};

export const buildFavoriteHref = (
  organizationCode: string,
  routeInfo: FavoriteRouteInfo,
) => {
  if (routeInfo.kind === 'root') {
    return buildGroupBrowsePath({
      organizationCode,
      rootGroupName: routeInfo.mainCode,
    });
  }

  if (routeInfo.kind === 'sub') {
    return buildGroupBrowsePath({
      organizationCode,
      rootGroupName: routeInfo.mainCode,
      subGroupName: routeInfo.subCode,
    });
  }

  return buildRepoBasePath(organizationCode, {
    mainCode: routeInfo.mainCode,
    subCode: routeInfo.subCode || NO_SUBGROUP_ROUTE_SEGMENT,
    repoCode: routeInfo.repoCode,
  });
};

export const isFavoriteGroup = (favoriteType?: FavoriteType) => (
  favoriteType === 'root' || favoriteType === 'sub'
);
