/**
 * 파이프라인 데이터 정규화 유틸리티
 *
 * 파이프라인 API 응답의 공통 변환 로직을 제공한다.
 */

import type { PipelineListStageJob, PipelineListStatus } from '@/components/pipelines/pipeline-list-screen/types';
import {
  type RawRecord,
  toText,
  toRecord,
  toRecordArray,
  toIsoDateText,
  toDurationSec,
  toDurationSecFromMs,
  inferDurationSecFromRange,
} from './primitive';

export const resolvePipelineDetailRecord = (value: unknown): RawRecord => {
  const root = toRecord(value);
  const result = toRecord(root?.result);

  return (
    toRecord(result?.detail)
    ?? toRecord(result?.pipelineDetail)
    ?? toRecord(result?.pipeline)
    ?? toRecord(result?.log)
    ?? result
    ?? {}
  );
};

export const toStageName = (record: RawRecord, fallbackName: string): string => {
  return toText(
    record.stage
    ?? record.stageName
    ?? record.stageNm
    ?? record.stage_nm
    ?? record.stageLabel
    ?? record.stage_label
  )
    ?? fallbackName;
};

export const toStageJobArray = (container: RawRecord): RawRecord[] => {
  return [
    ...toRecordArray(container.jobs),
    ...toRecordArray(container.jobList),
    ...toRecordArray(container.job_list),
    ...toRecordArray(container.builds),
    ...toRecordArray(container.buildList),
    ...toRecordArray(container.build_list),
    ...toRecordArray(container.nodes),
    ...toRecordArray(container.logList),
  ];
};

export const getRootJobs = (detail: RawRecord): RawRecord[] => {
  return toStageJobArray(detail);
};

export const toJobCreatedAt = (record: RawRecord): string | undefined => (
  toIsoDateText(
    record.created_at
    ?? record.createdAt
    ?? record.timestamp
    ?? record.started_at
    ?? record.startedAt
    ?? record.startTime
    ?? record.start_at
  )
);

export const inferStageStatusFromJobs = (jobs: PipelineListStageJob[]): PipelineListStatus => {
  if (jobs.some((job) => job.status === 'running')) return 'running';
  if (jobs.some((job) => job.status === 'failed')) return 'failed';
  if (jobs.some((job) => job.status === 'pending')) return 'pending';
  if (jobs.some((job) => job.status === 'manual')) return 'manual';
  if (jobs.every((job) => job.status === 'canceled')) return 'canceled';
  if (jobs.some((job) => job.status === 'success')) return 'success';
  return 'pending';
};

export const toRuntimeDurationSec = (
  record: RawRecord,
  startedAt?: string,
  finishedAt?: string,
): number | undefined => {
  return (
    inferDurationSecFromRange(startedAt, finishedAt)
    ?? toDurationSec(
      record.duration
      ?? record.durationSec
      ?? record.duration_time
      ?? record.durationTime
      ?? record.length
      ?? record.runTime
      ?? record.runningTime
      ?? record.executionTime,
    )
    ?? toDurationSecFromMs(
      record.durationMs
      ?? record.duration_ms
      ?? record.elapsedMs
      ?? record.elapsed_ms
      ?? record.runningTimeMs
      ?? record.running_time_ms
      ?? record.executionTimeMs
      ?? record.execution_time_ms,
    )
  );
};

export const buildDynamicPipelineDetailPath = (projectId: number, pipelineIid: string) => (
  `/gitlabrunner/build/pipeline/${projectId}/${encodeURIComponent(pipelineIid)}`
);
