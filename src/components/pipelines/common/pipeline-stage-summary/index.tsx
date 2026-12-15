'use client';

import { Fragment, useMemo } from 'react';
import { Popover, Tooltip } from 'antd';
import { useTranslations } from 'next-intl';
import {
  PipelineStatusTag,
} from '@/components/pipelines/common/pipeline-status';
import { pipelineStatusI18nKeyMap } from '@/components/pipelines/common/pipeline-status/types';
import type {
  PipelineListStage,
  PipelineListStageJob,
  PipelineListStatus,
} from '@/components/pipelines/pipeline-list-screen/types';
import {
  type RawRecord,
  toText,
  toRecord,
  toRecordArray,
  compareDateAsc,
} from '@/lib/normalizers/primitive';
import {
  toStageName,
  toStageJobArray,
  toJobCreatedAt,
  inferStageStatusFromJobs,
} from '@/lib/normalizers/pipeline';
import styles from './pipeline-stage-summary.module.css';

type StageJobCandidate = {
  id: string;
  name: string;
  status: PipelineListStatus;
  stageName: string;
  createdAt?: string;
  originalOrder: number;
};

type StageAggregate = {
  name: string;
  jobs: StageJobCandidate[];
  createdAt?: string;
  originalOrder: number;
};

const toPipelineStatus = (value: unknown, inProgress?: unknown): PipelineListStatus => {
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
  if (normalized === 'manual') return 'manual';
  return 'pending';
};

const toPipelineStatusI18nKey = (status: PipelineListStatus) => pipelineStatusI18nKeyMap[status];

const compareCreatedAtAsc = compareDateAsc;

const resolveDetailRecord = (value: unknown): RawRecord => {
  const root = toRecord(value);
  if (!root) return {};
  const result = toRecord(root.result);

  return (
    toRecord(root.detail)
    ?? toRecord(result?.detail)
    ?? toRecord(result?.pipelineDetail)
    ?? toRecord(result?.pipeline)
    ?? toRecord(result?.log)
    ?? result
    ?? root
  );
};

const toStageJobCandidate = (
  job: RawRecord,
  fallbackStageName: string,
  originalOrder: number,
): StageJobCandidate => {
  const stageName = toStageName(job, fallbackStageName);
  return {
    id: String(
      job.id
      ?? job.buildId
      ?? job.nodeId
      ?? job.jobId
      ?? `${stageName}-job-${originalOrder + 1}`
    ),
    name: toText(job.name)
      ?? toText(job.displayName)
      ?? toText(job.nodeNm)
      ?? toText(job.jobName)
      ?? `${stageName} / job-${originalOrder + 1}`,
    status: toPipelineStatus(
      job.status ?? job.result ?? job.nodeStatus ?? job.state,
      job.inProgress
    ),
    stageName,
    createdAt: toJobCreatedAt(job),
    originalOrder,
  };
};

const toStagesFromDetail = (detailLike: unknown): PipelineListStage[] => {
  const detail = resolveDetailRecord(detailLike);
  const stageRecords = toRecordArray(detail.stages);

  const stagesByName = new Map<string, StageAggregate>();
  let globalOrder = 0;

  const ensureStage = (name: string, originalOrder: number, createdAt?: string): StageAggregate => {
    const existing = stagesByName.get(name);
    if (existing) {
      if (existing.createdAt === undefined && createdAt) {
        existing.createdAt = createdAt;
      }
      return existing;
    }

    const stage: StageAggregate = {
      name,
      jobs: [],
      createdAt,
      originalOrder,
    };
    stagesByName.set(name, stage);
    return stage;
  };

  stageRecords.forEach((stageRecord, stageIndex) => {
    const defaultStageName = toText(stageRecord.name)
      ?? toText(stageRecord.displayName)
      ?? toText(stageRecord.stageNm)
      ?? `stage-${stageIndex + 1}`;
    const stageName = toStageName(stageRecord, defaultStageName);

    const stageJobs = toStageJobArray(stageRecord);
    const stageCandidates = stageJobs.length > 0 ? stageJobs : [stageRecord];
    const stageCreatedAt = toJobCreatedAt(stageRecord);
    const stage = ensureStage(stageName, stageIndex, stageCreatedAt);

    stageCandidates.forEach((candidate) => {
      const mapped = toStageJobCandidate(candidate, stageName, globalOrder);
      globalOrder += 1;
      const jobStage = ensureStage(mapped.stageName, stage.originalOrder, stageCreatedAt);
      jobStage.jobs.push(mapped);
    });
  });

  const rootJobs = toStageJobArray(detail);
  rootJobs.forEach((job, index) => {
    const fallbackStageName = `stage-${stageRecords.length + index + 1}`;
    const mapped = toStageJobCandidate(job, fallbackStageName, globalOrder);
    globalOrder += 1;
    ensureStage(mapped.stageName, stageRecords.length + index).jobs.push(mapped);
  });

  const stageList = Array.from(stagesByName.values());
  stageList.forEach((stage) => {
    const seen = new Set<string>();
    stage.jobs = [...stage.jobs]
      .sort((left, right) => {
        const createdAtDiff = compareCreatedAtAsc(left.createdAt, right.createdAt);
        if (createdAtDiff !== 0) return createdAtDiff;
        return left.originalOrder - right.originalOrder;
      })
      .filter((job) => {
        const key = `${job.id}::${job.stageName}`;
        if (seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      });
  });

  stageList.sort((left, right) => {
    const leftCreatedAt = left.jobs[0]?.createdAt ?? left.createdAt;
    const rightCreatedAt = right.jobs[0]?.createdAt ?? right.createdAt;
    const createdAtDiff = compareCreatedAtAsc(leftCreatedAt, rightCreatedAt);
    if (createdAtDiff !== 0) return createdAtDiff;
    return left.originalOrder - right.originalOrder;
  });

  return stageList.map((stage) => {
    const jobs: PipelineListStageJob[] = stage.jobs.map((job) => ({
      id: job.id,
      name: job.name,
      status: job.status,
    }));

    return {
      name: stage.name,
      status: jobs.length > 0 ? inferStageStatusFromJobs(jobs) : 'pending',
      jobs,
    };
  });
};

function StageStatusIcon({ status }: { status: PipelineListStatus }) {
  const tStatus = useTranslations('pipeline.common.status');

  return (
    <PipelineStatusTag
      status={status}
      iconOnly
      label={tStatus(toPipelineStatusI18nKey(status))}
      className={styles.stageStatusIcon}
      hoverable={false}
    />
  );
}

function StageJobsPopoverContent({
  stage,
  onSelectJob,
}: {
  stage: PipelineListStage;
  onSelectJob?: (jobId: string) => void;
}) {
  const tEmpty = useTranslations('pipeline.detail.empty');
  const jobs = stage.jobs || [];

  return (
    <div className={styles.stageJobsPopup}>
      <div className={styles.stageJobsPopupTitle}>{stage.name}</div>
      <div className={styles.stageJobsPopupList}>
        {jobs.length === 0 ? (
          <div className={styles.stageJobsPopupEmpty}>{tEmpty('noJobs')}</div>
        ) : (
          jobs.map((job) => (
            onSelectJob ? (
              <button
                key={job.id}
                type="button"
                className={`${styles.stageJobsPopupItem} ${styles.stageJobsPopupItemButton}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectJob(job.id);
                }}
              >
                <StageStatusIcon status={job.status} />
                <span>{job.name}</span>
              </button>
            ) : (
              <div key={job.id} className={styles.stageJobsPopupItem}>
                <StageStatusIcon status={job.status} />
                <span>{job.name}</span>
              </div>
            )
          ))
        )}
      </div>
    </div>
  );
}

export interface PipelineStageSummaryProps {
  stages?: PipelineListStage[];
  pipelineDetail?: unknown;
  maxStagesPerRow?: number;
  onSelectJob?: (jobId: string) => void;
}

export default function PipelineStageSummary({
  stages,
  pipelineDetail,
  maxStagesPerRow = 11,
  onSelectJob,
}: PipelineStageSummaryProps) {
  const tStatus = useTranslations('pipeline.common.status');
  const resolvedStages = useMemo(() => {
    const fromDetail = toStagesFromDetail(pipelineDetail);
    if (fromDetail.length > 0) {
      return fromDetail;
    }
    return stages ?? [];
  }, [pipelineDetail, stages]);

  if (!resolvedStages || resolvedStages.length === 0) {
    return <span className={styles.cellPlaceholder} />;
  }

  const stageRows: PipelineListStage[][] = [];
  for (let i = 0; i < resolvedStages.length; i += maxStagesPerRow) {
    stageRows.push(resolvedStages.slice(i, i + maxStagesPerRow));
  }

  return (
    <div className={styles.stageRows}>
      {stageRows.map((row, rowIndex) => (
        <div key={`stage-row-${rowIndex}`} className={styles.stageIconRow}>
          {row.map((stage, index) => (
            <Fragment key={`${stage.name}-${index}`}>
              <Popover
                trigger="click"
                placement="bottom"
                classNames={{ root: styles.stageJobsPopover }}
                content={<StageJobsPopoverContent stage={stage} onSelectJob={onSelectJob} />}
              >
                <button
                  type="button"
                  className={styles.stageIconButton}
                  onClick={(event) => event.stopPropagation()}
                >
                  <Tooltip title={`${stage.name}: ${tStatus(toPipelineStatusI18nKey(stage.status))}`}>
                    <span>
                      <StageStatusIcon status={stage.status} />
                    </span>
                  </Tooltip>
                </button>
              </Popover>
              {index < row.length - 1 ? <span className={styles.stageConnector} aria-hidden /> : null}
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
