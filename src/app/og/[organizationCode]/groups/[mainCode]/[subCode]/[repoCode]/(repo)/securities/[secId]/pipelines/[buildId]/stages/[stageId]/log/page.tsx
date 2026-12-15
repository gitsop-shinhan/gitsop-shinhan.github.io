'use client';

import { useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import PipelineJobLogScreen from '@/components/pipelines/pipeline-job-log-screen';
import type { PipelineJobLogLoadPayload } from '@/components/pipelines/pipeline-job-log-screen/actions';
import { useRepoParams } from '@/hooks/useRepoParams';
import { createSecurityPipelineJobLogPageActions } from './_actions/security-pipeline-job-log.actions';

export default function SecurityPipelineStageLogPage() {
  const params = useParams<{
    organizationCode: string;
    secId: string;
    buildId: string;
    stageId: string;
  }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mainCode, subCode, repoCode, projectId } = useRepoParams();

  const organizationCode = params?.organizationCode ?? '';
  const secId = params?.secId ?? '';
  const buildId = params?.buildId ?? '';
  const stageId = params?.stageId ?? '';
  const branch = searchParams.get('branch') ?? undefined;
  const systemEnv = searchParams.get('systemEnv') ?? undefined;
  const preservedQueryString = searchParams.toString();

  const loadPayload = useMemo<PipelineJobLogLoadPayload>(() => ({
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId,
    pipelineIid: buildId,
    jobId: stageId,
    ref: branch,
  }), [branch, buildId, mainCode, organizationCode, projectId, repoCode, stageId, subCode]);

  const actions = useMemo(
    () => createSecurityPipelineJobLogPageActions({
      push: (href: string) => router.push(href),
      secId,
      preservedQueryString,
      systemEnv,
      initialLoadPayload: loadPayload,
    }),
    [loadPayload, preservedQueryString, router, secId, systemEnv],
  );

  return (
    <PipelineJobLogScreen
      actions={actions}
      loadPayload={loadPayload}
    />
  );
}
