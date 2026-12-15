'use client';

import { useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import PipelineDatailScreen from '@/components/pipelines/pipeline-datail-screen';
import type { PipelineDatailLoadPayload } from '@/components/pipelines/pipeline-datail-screen/actions';
import { useRepoParams } from '@/hooks/useRepoParams';
import { createSecurityPipelineDetailPageActions } from './_actions/security-pipeline-detail.actions';

export default function SecurityPipelineDetailPage() {
  const params = useParams<{
    organizationCode: string;
    secId: string;
    buildId: string;
  }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mainCode, subCode, repoCode, projectId } = useRepoParams();

  const organizationCode = params?.organizationCode ?? '';
  const secId = params?.secId ?? '';
  const buildId = params?.buildId ?? '';
  const branch = searchParams.get('branch') ?? undefined;
  const systemEnv = searchParams.get('systemEnv') ?? undefined;
  const preservedQueryString = searchParams.toString();

  const loadPayload = useMemo<PipelineDatailLoadPayload>(() => ({
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId,
    pipelineIid: buildId,
    ref: branch,
  }), [branch, buildId, mainCode, organizationCode, projectId, repoCode, subCode]);

  const actions = useMemo(
    () => createSecurityPipelineDetailPageActions({
      push: (href: string) => router.push(href),
      secId,
      preservedQueryString,
      systemEnv,
      initialLoadPayload: loadPayload,
    }),
    [loadPayload, preservedQueryString, router, secId, systemEnv],
  );

  return (
    <PipelineDatailScreen
      actions={actions}
      loadPayload={loadPayload}
    />
  );
}
