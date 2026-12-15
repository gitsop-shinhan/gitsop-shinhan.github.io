/**
 * 공통 primitive 정규화 유틸리티
 *
 * API 응답의 unknown 값을 안전한 타입으로 변환한다.
 */

export type RawRecord = Record<string, unknown>;

export const toText = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed || undefined;
};

export const toNumber = (value: unknown): number | undefined => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return undefined;
};

export const toPositiveNumber = (value?: string | number | null) => {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return undefined;
  }
  return parsed;
};

export const toRecord = (value: unknown): RawRecord | undefined => {
  if (
    typeof value === 'object'
    && value !== null
    && !Array.isArray(value)
  ) {
    return value as RawRecord;
  }
  return undefined;
};

export const toRecordArray = (value: unknown): RawRecord[] => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is RawRecord => (
    typeof item === 'object'
    && item !== null
    && !Array.isArray(item)
  ));
};

export const toIsoDateText = (value: unknown): string | undefined => {
  if (value instanceof Date) {
    const timestamp = value.getTime();
    if (!Number.isNaN(timestamp)) {
      return value.toISOString();
    }
    return undefined;
  }

  const numeric = toNumber(value);
  if (typeof numeric === 'number' && Math.abs(numeric) >= 1_000_000_000) {
    const timestamp = Math.abs(numeric) < 1_000_000_000_000
      ? numeric * 1000
      : numeric;
    const parsedFromNumber = new Date(timestamp);
    if (!Number.isNaN(parsedFromNumber.getTime())) {
      return parsedFromNumber.toISOString();
    }
  }

  const text = toText(value);
  if (!text) return undefined;
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }
  return parsed.toISOString();
};

export const parseClockDurationSec = (value: string): number | undefined => {
  const hhmmss = /^(\d+):([0-5]?\d):([0-5]?\d(?:\.\d+)?)$/.exec(value);
  if (hhmmss) {
    const [, hours, minutes, seconds] = hhmmss;
    const totalSeconds = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
    if (Number.isFinite(totalSeconds) && totalSeconds >= 0) {
      return Math.floor(totalSeconds);
    }
    return undefined;
  }

  const mmss = /^(\d+):([0-5]?\d(?:\.\d+)?)$/.exec(value);
  if (mmss) {
    const [, minutes, seconds] = mmss;
    const totalSeconds = Number(minutes) * 60 + Number(seconds);
    if (Number.isFinite(totalSeconds) && totalSeconds >= 0) {
      return Math.floor(totalSeconds);
    }
    return undefined;
  }

  return undefined;
};

export const toDurationSec = (value: unknown): number | undefined => {
  const numeric = toNumber(value);
  if (typeof numeric === 'number' && numeric >= 0) {
    return Math.floor(numeric);
  }
  const text = toText(value);
  if (!text) {
    return undefined;
  }

  const clockDuration = parseClockDurationSec(text);
  if (typeof clockDuration === 'number') {
    return clockDuration;
  }

  const secondsWithOptionalSuffix = /^(\d+(?:\.\d+)?)\s*(s|sec|secs|second|seconds)?$/i.exec(text);
  if (secondsWithOptionalSuffix) {
    const parsed = Number(secondsWithOptionalSuffix[1]);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.floor(parsed);
    }
  }

  return undefined;
};

export const toDurationSecFromMs = (value: unknown): number | undefined => {
  const numeric = toNumber(value);
  if (typeof numeric !== 'number' || numeric < 0) {
    return undefined;
  }
  return Math.floor(numeric / 1000);
};

export const inferDurationSecFromRange = (startedAt?: string, finishedAt?: string): number | undefined => {
  if (!startedAt || !finishedAt) {
    return undefined;
  }

  const startedTs = new Date(startedAt).getTime();
  const finishedTs = new Date(finishedAt).getTime();
  if (Number.isNaN(startedTs) || Number.isNaN(finishedTs) || finishedTs < startedTs) {
    return undefined;
  }

  return Math.floor((finishedTs - startedTs) / 1000);
};

export const inferFinishedAtFromStartedAndDuration = (
  startedAt?: string,
  durationSec?: number,
): string | undefined => {
  if (!startedAt || typeof durationSec !== 'number' || durationSec < 0) {
    return undefined;
  }

  const startedAtMs = new Date(startedAt).getTime();
  if (Number.isNaN(startedAtMs)) {
    return undefined;
  }

  const normalizedDurationSec = Math.floor(durationSec);
  return new Date(startedAtMs + normalizedDurationSec * 1000).toISOString();
};

export const toSortableTimestamp = (value?: string): number => {
  if (!value) return Number.POSITIVE_INFINITY;
  const ts = new Date(value).getTime();
  if (Number.isNaN(ts)) {
    return Number.POSITIVE_INFINITY;
  }
  return ts;
};

export const compareDateAsc = (left?: string, right?: string): number => {
  const leftTs = toSortableTimestamp(left);
  const rightTs = toSortableTimestamp(right);
  if (leftTs === rightTs) {
    return 0;
  }
  return leftTs - rightTs;
};
