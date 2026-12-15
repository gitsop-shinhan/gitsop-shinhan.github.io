'use client';

import { useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import PipelineDatailScreen from '@/components/pipelines/pipeline-datail-screen';
import type { PipelineDatailLoadPayload } from '@/components/pipelines/pipeline-datail-screen/actions';
import { useRepoParams } from '@/hooks/useRepoParams';
import { createPipelineDetailPageActions } from './_actions/pipeline-detail.actions';

const PAGE_QUERY_KEY = 'page';

const decodePathParam = (value?: string) => {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const parsePageParam = (value: string | null) => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
};

export default function PipelineDetailPage() {
  const params = useParams<{
    organizationCode: string;
    pipelineId: string;
  }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mainCode, subCode, repoCode, projectId } = useRepoParams();

  const organizationCode = params?.organizationCode ?? '';
  const pipelineIid = decodePathParam(params?.pipelineId);
  const ref = searchParams.get('ref') ?? undefined;
  const sha = searchParams.get('sha') ?? undefined;
  const gitType = searchParams.get('gitType') ?? undefined;
  const returnTo = searchParams.get('returnTo') ?? undefined;
  const currentPage = parsePageParam(searchParams.get(PAGE_QUERY_KEY));

  const loadPayload = useMemo<PipelineDatailLoadPayload>(() => ({
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId,
    pipelineIid,
    page: currentPage,
    ref,
    sha,
    gitType,
    returnTo,
  }), [currentPage, gitType, mainCode, organizationCode, pipelineIid, projectId, ref, repoCode, returnTo, sha, subCode]);

  const actions = useMemo(
    () => createPipelineDetailPageActions({
      push: (href: string) => router.push(href),
      initialLoadPayload: loadPayload,
    }),
    [loadPayload, router],
  );

  return (
    <PipelineDatailScreen
      actions={actions}
      loadPayload={loadPayload}
    />
  );
}
