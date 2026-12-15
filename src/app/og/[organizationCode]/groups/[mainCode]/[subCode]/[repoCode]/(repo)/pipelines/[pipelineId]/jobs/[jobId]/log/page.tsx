'use client';

import { useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import PipelineJobLogScreen from '@/components/pipelines/pipeline-job-log-screen';
import type { PipelineJobLogLoadPayload } from '@/components/pipelines/pipeline-job-log-screen/actions';
import { useRepoParams } from '@/hooks/useRepoParams';
import { createPipelineJobLogPageActions } from './_actions/pipeline-job-log.actions';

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

export default function PipelineJobLogPage() {
  const params = useParams<{
    organizationCode: string;
    pipelineId: string;
    jobId: string;
  }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mainCode, subCode, repoCode, projectId } = useRepoParams();

  const organizationCode = params?.organizationCode ?? '';
  const pipelineIid = decodePathParam(params?.pipelineId);
  const jobId = decodePathParam(params?.jobId);

  const ref = searchParams.get('ref') ?? undefined;
  const sha = searchParams.get('sha') ?? undefined;
  const gitType = searchParams.get('gitType') ?? undefined;
  const currentPage = parsePageParam(searchParams.get(PAGE_QUERY_KEY));

  const loadPayload = useMemo<PipelineJobLogLoadPayload>(() => ({
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId,
    pipelineIid,
    jobId,
    page: currentPage,
    ref,
    sha,
    gitType,
  }), [currentPage, gitType, jobId, mainCode, organizationCode, pipelineIid, projectId, ref, repoCode, sha, subCode]);

  const actions = useMemo(
    () => createPipelineJobLogPageActions({ push: (href: string) => router.push(href) }),
    [router],
  );

  return (
    <PipelineJobLogScreen
      actions={actions}
      loadPayload={loadPayload}
    />
  );
}
