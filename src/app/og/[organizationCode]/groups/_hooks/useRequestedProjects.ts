import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  getApiClient,
  getProjectCreateInfolist,
} from '@/services/apis';
import { normalizeApproveStatus } from '@/lib/constants/requested-project-status';
import { shouldIncludeRequestedProject } from '@/lib/projects/requested-project-visibility';
import type { GetProjectCreateInfolistResponse200 } from '@gitsop/api-sdk';

type PrjInfo = NonNullable<
  NonNullable<GetProjectCreateInfolistResponse200['result']>['prjInfoList']
>[number];

export interface RequestedProject {
  id: number;
  name: string;
  groupName: string;
  subGroupName: string;
  subGroupId: string;
  prjCrtTitle: string;
  prjRequesterNm: string;
  prjRequestDttm: string;
  prjCrtStatus: string;
  prjCrtApproveStatus: string;
  prjReviewerComment: string;
  prjReviewerApproveStatus: string;
}

function normalizeRequestedProject(item: PrjInfo): RequestedProject {
  return {
    id: item.id ?? 0,
    name: item.name ?? '',
    groupName: item.groupName ?? '',
    subGroupName: item.subGroupName ?? '',
    subGroupId: item.subGroupId ?? '',
    prjCrtTitle: item.prjCrtTitle ?? '',
    prjRequesterNm: item.prjRequesterNm ?? '',
    prjRequestDttm: item.prjRequestDttm ?? '',
    prjCrtStatus: item.prjCrtStatus ?? '',
    prjCrtApproveStatus: item.prjCrtApproveStatus ?? '',
    prjReviewerComment: item.prjReviewerComment ?? '',
    prjReviewerApproveStatus: item.prjReviewerApproveStatus ?? '',
  };
}

const PER_PAGE = 10;
async function fetchAllRequestedProjects() {
  const first = await getProjectCreateInfolist(getApiClient(), {
    pathParams: {},
    query: { searcher: 'requester', page: '1', perPage: String(PER_PAGE) },
  });

  const allItems: PrjInfo[] = [...(first?.result?.prjInfoList ?? [])];
  const total = first?.result?.paginationInfo?.totalRecordCount ?? 0;
  const totalPages = Math.ceil(total / PER_PAGE);

  if (totalPages > 1) {
    const remaining = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        getProjectCreateInfolist(getApiClient(), {
          pathParams: {},
          query: { searcher: 'requester', page: String(i + 2), perPage: String(PER_PAGE) },
        }),
      ),
    );
    for (const res of remaining) {
      allItems.push(...(res?.result?.prjInfoList ?? []));
    }
  }

  const uniqueItems = Array.from(
    new Map(allItems.map((item) => [item.id, item])).values(),
  );

  return { items: uniqueItems, totalCount: total };
}

export function useRequestedProjects() {
  const { data, isLoading } = useQuery({
    queryKey: ['projectCreateInfolist'],
    queryFn: fetchAllRequestedProjects,
    staleTime: 0,
  });

  const allProjects = useMemo<RequestedProject[]>(
    () => data?.items.map(normalizeRequestedProject) ?? [],
    [data?.items],
  );

  const requestedProjects = useMemo(() => {
    const nowTimestamp = Date.now();

    return allProjects.filter((project) => {
      const normalizedStatus = normalizeApproveStatus(
        project.prjCrtApproveStatus,
        project.prjCrtStatus,
      );
      const requestedStatus = normalizedStatus === 'completed'
        ? 'approved'
        : normalizedStatus === 'unknown'
          ? 'pending'
          : normalizedStatus;

      return shouldIncludeRequestedProject({
        requestedStatus,
        createdAt: project.prjRequestDttm,
        nowTimestamp,
      });
    });
  }, [allProjects]);

  return {
    requestedProjects,
    requestedCount: requestedProjects.length,
    isLoading,
  };
}
