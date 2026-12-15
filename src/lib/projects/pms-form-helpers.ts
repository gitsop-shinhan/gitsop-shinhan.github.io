type DateValueLike = { valueOf: () => number } | string;

export const toTrimmedText = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed || undefined;
};

export const toNumberOrUndefined = (value?: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
};

export const toPositiveInteger = (
  value: string | number | null | undefined,
) => {
  if (value == null || value === '') {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.floor(parsed);
};

export const toDateYmd = (value?: DateValueLike) => {
  if (!value) {
    return undefined;
  }

  const date = typeof value === 'string' ? new Date(value) : new Date(value.valueOf());
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parsePmsAssigneeIds = (value?: string) => {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

export const normalizePmsAssigneeField = (
  value?: string | string[],
  emptyValue?: string,
) => {
  if (Array.isArray(value)) {
    const normalized = value
      .map((item) => item.trim())
      .filter(Boolean);

    return normalized.length > 0 ? normalized.join(',') : emptyValue;
  }

  return toTrimmedText(value) ?? emptyValue;
};
