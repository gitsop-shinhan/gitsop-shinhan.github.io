import { useMemo, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getApiClient,
  getUserFavorites,
  postUserFavorites,
  deleteUserFavoritesProjectId,
  getUserFavoritesProjectIdCheck,
} from '@/services/apis';
import type { NormalizedProject } from '@/types/project';
import {
  buildFavoritePath,
  resolveFavoriteRoute,
  type FavoriteProjectRoute,
} from '@/lib/utils/favorite-route';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';

type FavoriteItem = {
  projectId?: string;
  projectNm?: string;
  gitPrjNm?: string;
  createDttm?: string;
  [key: string]: unknown;
};

type FavoritesResponse = {
  resultCode?: number;
  resultMessage?: string;
  result?: { data?: FavoriteItem[] };
};

export type FavoriteProject = NormalizedProject & FavoriteProjectRoute;

export function useFavorites() {
  const { organizationCode = '' } = useParams<{ organizationCode?: string }>();
  const queryClient = useQueryClient();
  const favoritesQueryKeys = useMemo(
    () => ([
      buildOrganizationQueryKey(organizationCode, 'userFavorites'),
      buildOrganizationQueryKey(organizationCode, 'favoriteRepos'),
    ]),
    [organizationCode],
  );

  const { data: favoritesData } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'userFavorites'),
    queryFn: () => getUserFavorites(getApiClient(), { pathParams: {} }),
  });

  const favoriteProjectIds = useMemo(() => {
    const ids = new Set<string>();
    favoritesData?.result?.data?.forEach((item: { projectId?: string }) => {
      if (item.projectId) ids.add(String(item.projectId));
    });
    return ids;
  }, [favoritesData]);

  const favoriteProjects: FavoriteProject[] = useMemo(() => {
    return (favoritesData?.result?.data ?? []).map((item: {
      projectId?: string;
      projectNm?: string;
      gitPrjNm?: string;
      createDttm?: string;
    }) => {
      const resolvedFavorite = resolveFavoriteRoute(item);
      return {
        id: Number(item.projectId) || 0,
        name: resolvedFavorite.name,
        parentGroupNm: resolvedFavorite.parentGroupNm,
        groupNm: resolvedFavorite.groupNm,
        createdAt: item.createDttm ?? '',
        lastActivityAt: item.createDttm ?? '',
        starCount: 1,
        favoriteType: resolvedFavorite.favoriteType,
        favoriteRoute: resolvedFavorite.favoriteRoute,
      };
    });
  }, [favoritesData]);

  const isFavorited = useCallback(
    (projectId: string | number) => favoriteProjectIds.has(String(projectId)),
    [favoriteProjectIds],
  );

  /**
   * check API 응답을 최종 권위로 삼아 캐시를 직접 보정한다.
   * - 서버가 YES인데 캐시에 없으면 → 이전 스냅샷 복원 (즐겨찾기 복구)
   * - 서버가 NO인데 캐시에 있으면 → 해당 항목 제거 (즐겨찾기 해제)
   */
  const verifyAndSync = async (
    projectId: number,
    expectedFavorited: boolean,
    previousSnapshots?: { key: readonly unknown[]; data: unknown }[],
  ) => {
    try {
      const res = await getUserFavoritesProjectIdCheck(getApiClient(), {
        pathParams: { projectId },
      });
      const serverStatus = res?.result?.status ?? false;

      if (serverStatus === expectedFavorited) return; // 일치하면 아무 것도 안 함

      if (!serverStatus) {
        // 서버: 즐겨찾기 아님 → 캐시에서 직접 제거
        favoritesQueryKeys.forEach((key) => {
          queryClient.setQueryData<FavoritesResponse>(key, (old) => {
            if (!old?.result?.data) return old;
            return {
              ...old,
              result: {
                ...old.result,
                data: old.result.data.filter(
                  (i) => String(i.projectId) !== String(projectId),
                ),
              },
            };
          });
        });
      } else {
        // 서버: 즐겨찾기임 → 이전 스냅샷으로 복원 (삭제 취소)
        if (previousSnapshots) {
          restoreCaches(previousSnapshots);
        } else {
          favoritesQueryKeys.forEach((key) =>
            queryClient.invalidateQueries({ queryKey: key }),
          );
        }
      }
    } catch {
      favoritesQueryKeys.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: key }),
      );
    }
  };

  // ── 캐시 스냅샷 저장 & 복원 헬퍼 ──
  const snapshotCaches = () =>
    favoritesQueryKeys.map((key) => ({
      key,
      data: queryClient.getQueryData(key),
    }));

  const restoreCaches = (snapshots: { key: readonly unknown[]; data: unknown }[]) => {
    snapshots.forEach(({ key, data }) => queryClient.setQueryData(key, data));
  };

  // ── 즐겨찾기 추가 (optimistic) ──
  const addFavoriteMutation = useMutation({
    mutationFn: (project: NormalizedProject) =>
      postUserFavorites(getApiClient(), {
        pathParams: {},
        body: {
          gitPrjNm: buildFavoritePath(project),
          projectId: String(project.id),
          projectNm: project.name,
        },
      }),
    onMutate: async (project) => {
      await Promise.all(
        favoritesQueryKeys.map((key) =>
          queryClient.cancelQueries({ queryKey: key }),
        ),
      );
      const previous = snapshotCaches();

      const newItem: FavoriteItem = {
        projectId: String(project.id),
        projectNm: project.name,
        gitPrjNm: buildFavoritePath(project),
        createDttm: new Date().toISOString(),
      };

      favoritesQueryKeys.forEach((key) => {
        queryClient.setQueryData<FavoritesResponse>(key, (old) => {
          if (!old?.result?.data) return old;
          if (old.result.data.some((i) => String(i.projectId) === String(project.id))) return old;
          return {
            ...old,
            result: { ...old.result, data: [...old.result.data, newItem] },
          };
        });
      });

      return { previous };
    },
    onError: (_err, _project, context) => {
      if (context?.previous) restoreCaches(context.previous);
    },
    onSuccess: (_data, project) => {
      // 추가 후 check → NO이면 캐시에서 제거 (스냅샷 불필요)
      void verifyAndSync(project.id, true);
    },
  });

  // ── 즐겨찾기 삭제 (optimistic) ──
  const removeFavoriteMutation = useMutation({
    mutationFn: (projectId: number) =>
      deleteUserFavoritesProjectId(getApiClient(), {
        pathParams: { projectId },
      }),
    onMutate: async (projectId) => {
      await Promise.all(
        favoritesQueryKeys.map((key) =>
          queryClient.cancelQueries({ queryKey: key }),
        ),
      );
      const previous = snapshotCaches();

      favoritesQueryKeys.forEach((key) => {
        queryClient.setQueryData<FavoritesResponse>(key, (old) => {
          if (!old?.result?.data) return old;
          return {
            ...old,
            result: {
              ...old.result,
              data: old.result.data.filter(
                (i) => String(i.projectId) !== String(projectId),
              ),
            },
          };
        });
      });

      return { previous };
    },
    onError: (_err, _projectId, context) => {
      if (context?.previous) restoreCaches(context.previous);
    },
    onSuccess: (_data, projectId, context) => {
      // 삭제 후 check → YES이면 이전 스냅샷으로 복원 (즐겨찾기 복구)
      void verifyAndSync(projectId, false, context?.previous);
    },
  });

  const toggleFavorite = (e: React.MouseEvent, project: NormalizedProject) => {
    e.stopPropagation();
    if (isFavorited(project.id)) {
      removeFavoriteMutation.mutate(project.id);
    } else {
      addFavoriteMutation.mutate(project);
    }
  };

  return {
    favoriteProjectIds,
    favoriteProjects,
    toggleFavorite,
    isFavorited,
  };
}
