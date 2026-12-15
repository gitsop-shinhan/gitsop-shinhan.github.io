const getActivityListFromUnknownShape = <T extends Record<string, unknown>>(value: unknown): T[] | null => {
  if (Array.isArray(value)) {
    return value as T[];
  }

  if (!value || typeof value !== 'object') {
    return null;
  }

  const record = value as Record<string, unknown>;
  const candidateKeys = ['activityList', 'list', 'items', 'content', 'rows', 'data'];
  for (const key of candidateKeys) {
    const candidate = record[key];
    if (Array.isArray(candidate)) {
      return candidate as T[];
    }
  }

  return null;
};

export const resolveUserActivityList = <T extends Record<string, unknown>>(
  response: unknown,
): T[] => {
  if (!response || typeof response !== 'object') {
    return [];
  }

  const result = (response as Record<string, unknown>).result;
  if (!result || typeof result !== 'object') {
    return [];
  }

  const activityListContainer = (result as Record<string, unknown>).activityList;
  const resolved = getActivityListFromUnknownShape<T>(activityListContainer);
  if (resolved) {
    return resolved;
  }

  return [];
};
