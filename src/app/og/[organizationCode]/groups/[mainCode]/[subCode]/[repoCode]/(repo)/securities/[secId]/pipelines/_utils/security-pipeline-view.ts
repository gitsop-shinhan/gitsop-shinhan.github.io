'use client';

import type { PipelineDatailJob, PipelineExecutionStatus, PipelineJobStatus } from '@/components/pipelines/pipeline-datail-screen/types';
import type { PipelineJobLogStage, PipelineJobLogStatus } from '@/components/pipelines/pipeline-job-log-screen/types';
import {
  type RawRecord,
  inferFinishedAtFromStartedAndDuration,
  toDurationSec,
  toDurationSecFromMs,
  toIsoDateText,
  toRecordArray,
  toText,
} from '@/lib/normalizers/primitive';

export const toSecurityPipelineExecutionStatus = (value: unknown, inProgress?: unknown): PipelineExecutionStatus => {
  if (typeof inProgress === 'boolean' && inProgress) {
    return 'running';
  }

  const normalized = toText(value)?.toLowerCase();
  if (
    normalized === 'success'
    || normalized === 'passed'
    || normalized === 'succeeded'
    || normalized === 'ok'
  ) return 'success';
  if (
    normalized === 'failed'
    || normalized === 'failure'
    || normalized === 'error'
  ) return 'failed';
  if (
    normalized === 'running'
    || normalized === 'in_progress'
    || normalized === 'inprogress'
    || normalized === 'progress'
  ) return 'running';
  if (
    normalized === 'canceled'
    || normalized === 'cancelled'
    || normalized === 'aborted'
  ) return 'canceled';
  return 'pending';
};

export const toSecurityPipelineJobStatus = (
  value: unknown,
  inProgress?: unknown,
): PipelineJobStatus => {
  const normalized = toText(value)?.toLowerCase();
  if (normalized === 'manual') return 'manual';
  if (normalized === 'skipped') return 'skipped';
  return toSecurityPipelineExecutionStatus(value, inProgress);
};

export const toSecurityPipelineJobLogStatus = (
  value: unknown,
  inProgress?: unknown,
): PipelineJobLogStatus => {
  const normalized = toText(value)?.toLowerCase();
  if (normalized === 'manual') return 'manual';
  if (normalized === 'skipped') return 'skipped';
  return toSecurityPipelineExecutionStatus(value, inProgress);
};

const toStageStartedAt = (stage: RawRecord) => (
  toIsoDateText(
    stage.startTimeMillis
    ?? stage.startTime
    ?? stage.startedAt
    ?? stage.started_at
    ?? stage.createdAt
    ?? stage.created_at,
  )
);

const toStageDurationSec = (stage: RawRecord) => (
  toDurationSecFromMs(stage.durationMillis)
  ?? toDurationSec(stage.durationMillis ?? stage.durationTime ?? stage.duration)
);

export const mapSecurityPipelineJobs = (detail: RawRecord): PipelineDatailJob[] => {
  return toRecordArray(detail.stages).map((stage, index) => {
    const stageName = toText(stage.name ?? stage.stageNm) ?? `stage-${index + 1}`;
    const startedAt = toStageStartedAt(stage);
    const durationSec = toStageDurationSec(stage);

    return {
      id: String(stage.id ?? `${stageName}-${index + 1}`),
      name: stageName,
      stage: stageName,
      status: toSecurityPipelineJobStatus(stage.status ?? stage.nodeStatus, stage.inProgress),
      startedAt,
      finishedAt: inferFinishedAtFromStartedAndDuration(startedAt, durationSec),
      durationSec,
    };
  });
};

export const mapSecurityPipelineStages = (detail: RawRecord): PipelineJobLogStage[] => {
  return toRecordArray(detail.stages).map((stage, index) => {
    const stageName = toText(stage.name ?? stage.stageNm) ?? `stage-${index + 1}`;
    return {
      name: stageName,
      jobs: [{
        id: String(stage.id ?? `${stageName}-${index + 1}`),
        name: stageName,
        status: toSecurityPipelineJobLogStatus(stage.status ?? stage.nodeStatus, stage.inProgress),
      }],
    };
  });
};

export const resolveSecurityPipelineRawLog = (logRecord: RawRecord) => {
  const logList = toRecordArray(logRecord.logList);
  if (logList.length === 0) {
    return toText(logRecord.text) ?? '';
  }

  return logList
    .map((item) => toText(item.text) ?? '')
    .filter(Boolean)
    .join('\n\n');
};
