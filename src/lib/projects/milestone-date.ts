import type { MilestoneSummary } from './milestone-model';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const isValidMilestoneDateValue = (value?: string) => {
  const normalized = value?.trim() ?? '';
  return DATE_PATTERN.test(normalized);
};

export const hasValidMilestoneDateRange = (startDate?: string, endDate?: string) => {
  return isValidMilestoneDateValue(startDate) && isValidMilestoneDateValue(endDate);
};

export const partitionMilestoneSummariesByScheduleValidity = (summaries: MilestoneSummary[]) => {
  const validSummaries: MilestoneSummary[] = [];
  const invalidSummaries: MilestoneSummary[] = [];

  summaries.forEach((summary) => {
    if (hasValidMilestoneDateRange(summary.milestone.startDate, summary.milestone.endDate)) {
      validSummaries.push(summary);
      return;
    }

    invalidSummaries.push(summary);
  });

  return {
    validSummaries,
    invalidSummaries,
  };
};
