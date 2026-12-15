import {
  type RawRecord,
  toPositiveNumber,
  toRecord,
  toRecordArray,
  toText,
} from '../normalizers/primitive';

const normalizeStatus = (value: unknown) => toText(value)?.toLowerCase();

const toStageJobArray = (container: RawRecord): RawRecord[] => {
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

const toPositiveIdValue = (value: unknown) => {
  if (typeof value === 'number' || typeof value === 'string' || value == null) {
    return toPositiveNumber(value);
  }

  return undefined;
};

const toManualJobId = (record?: RawRecord) => {
  if (!record) {
    return undefined;
  }

  return (
    toPositiveIdValue(record.id)
    ?? toPositiveIdValue(record.jobId)
    ?? toPositiveIdValue(record.buildId)
    ?? toPositiveIdValue(record.nodeId)
  );
};

export const shouldPromptPipelineVariableInput = (
  detail?: RawRecord | null,
) => {
  const normalizedDetail = toRecord(detail);
  return toRecordArray(normalizedDetail?.stages).some((stage) => normalizeStatus(stage.status) === 'manual');
};

export const resolveManualJobPlayId = (
  detail?: RawRecord | null,
) => {
  const normalizedDetail = toRecord(detail);
  const stages = toRecordArray(normalizedDetail?.stages);

  for (const stage of stages) {
    const manualStage = normalizeStatus(stage.status) === 'manual' ? stage : undefined;
    const manualNestedJob = toStageJobArray(stage).find((job) => (
      normalizeStatus(job.status ?? job.result ?? job.nodeStatus ?? job.state) === 'manual'
    ));

    const manualJobId = toManualJobId(manualNestedJob) ?? toManualJobId(manualStage);
    if (manualJobId) {
      return manualJobId;
    }
  }

  return undefined;
};
