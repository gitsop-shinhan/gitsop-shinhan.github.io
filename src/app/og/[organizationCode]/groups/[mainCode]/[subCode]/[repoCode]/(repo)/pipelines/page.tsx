'use client';

import { useCallback, useMemo, useRef } from 'react';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import PipelineListScreen from '@/components/pipelines/pipeline-list-screen';
import type { PipelineListLoadPayload } from '@/components/pipelines/pipeline-list-screen/actions';
import { useRepoParams } from '@/hooks/useRepoParams';
import { createPipelineListPageActions } from './_actions/pipeline-list.actions';

const PAGE_QUERY_KEY = 'page';
const FILTER_TAB_QUERY_KEY = 'tab';

type PipelineFilterTabKey = 'all' | 'finished';

const parsePageParam = (value: string | null) => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
};

function parseFilterTabParam(value: string | null): PipelineFilterTabKey {
  if (value === 'finished') {
    return 'finished';
  }

  return 'all';
}

export default function PipelinesPage() {
  const params = useParams<{ organizationCode: string }>();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { mainCode, subCode, repoCode, projectId } = useRepoParams();

  const organizationCode = params?.organizationCode ?? '';
  const ref = searchParams.get('ref') ?? undefined;
  const sha = searchParams.get('sha') ?? undefined;
  const gitType = searchParams.get('gitType') ?? undefined;
  const currentFilterTab = parseFilterTabParam(searchParams.get(FILTER_TAB_QUERY_KEY));
  const currentPage = parsePageParam(searchParams.get(PAGE_QUERY_KEY));
  const currentPageRef = useRef(currentPage);
  currentPageRef.current = currentPage;
  const currentRoute = useMemo(() => {
    const query = searchParams.toString();
    return query ? `${pathname}?${query}` : pathname;
  }, [pathname, searchParams]);

  const loadPayload = useMemo<PipelineListLoadPayload>(() => ({
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId,
    ref,
    sha,
    gitType,
  }), [gitType, mainCode, organizationCode, projectId, ref, repoCode, sha, subCode]);

  const actions = useMemo(
    () => createPipelineListPageActions({
      push: (href: string) => router.push(href),
      initialLoadPayload: loadPayload,
      getCurrentPage: () => currentPageRef.current,
      getReturnTo: () => currentRoute,
    }),
    [currentRoute, loadPayload, router],
  );

  const handleFilterTabChange = useCallback((nextTab: PipelineFilterTabKey) => {
    const nextSearchParams = new URLSearchParams(searchParams.toString());

    nextSearchParams.delete(PAGE_QUERY_KEY);

    if (nextTab === 'all') {
      nextSearchParams.delete(FILTER_TAB_QUERY_KEY);
    } else {
      nextSearchParams.set(FILTER_TAB_QUERY_KEY, 'finished');
    }

    const query = nextSearchParams.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    router.push(href);
  }, [pathname, router, searchParams]);

  const handlePageChange = useCallback((
    nextPage: number,
    options?: { history?: 'push' | 'replace' },
  ) => {
    const nextSearchParams = new URLSearchParams(searchParams.toString());

    if (nextPage <= 1) {
      nextSearchParams.delete(PAGE_QUERY_KEY);
    } else {
      nextSearchParams.set(PAGE_QUERY_KEY, String(nextPage));
    }

    const query = nextSearchParams.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    if (options?.history === 'replace') {
      router.replace(href);
      return;
    }

    router.push(href);
  }, [pathname, router, searchParams]);

  return (
    <PipelineListScreen
      actions={actions}
      activeFilterTab={currentFilterTab}
      loadPayload={loadPayload}
      currentPage={currentPage}
      onFilterTabChange={handleFilterTabChange}
      onPageChange={handlePageChange}
    />
  );
}
