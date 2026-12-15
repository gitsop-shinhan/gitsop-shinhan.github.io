type ResolveProjectMrCoreFieldInput = {
  currentValue?: string | null;
  projectValue?: string | null;
};

const toTrimmedText = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
};

const isSyntheticProjectFallback = (value: string) => {
  const normalized = value.trim().toLowerCase();
  return normalized.includes('synthetic mr')
    || normalized.startsWith('mock/request-');
};

export const resolveProjectMrCoreField = ({
  currentValue,
  projectValue,
}: ResolveProjectMrCoreFieldInput) => {
  const resolvedCurrent = toTrimmedText(currentValue);
  const resolvedProject = toTrimmedText(projectValue);

  if (!resolvedProject) {
    return resolvedCurrent ?? '';
  }

  if (!resolvedCurrent) {
    return resolvedProject;
  }

  if (isSyntheticProjectFallback(resolvedProject)) {
    return resolvedCurrent;
  }

  return resolvedProject;
};
