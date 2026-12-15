export interface PipelineCodeDeptItem {
  codeDept1?: string;
  codeDept2?: string;
  codeDept3?: string;
}

interface SelectOptionShape {
  value: string;
  label: string;
}

function hasTextValue(value?: string) {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeMatchKey(value?: string) {
  return value?.trim().toLowerCase().replace(/[\s_-]+/g, '') ?? '';
}

export function normalizePipelineDeployEnvValue(value?: string) {
  const normalized = normalizeMatchKey(value);

  if (!normalized) {
    return undefined;
  }

  if (normalized.includes('onprem')) {
    return 'onprem';
  }

  if (normalized.includes('container')) {
    return 'container';
  }

  return value?.trim().toLowerCase();
}

export function toPipelineDeployEnvOptions<T extends SelectOptionShape = SelectOptionShape>(
  items: PipelineCodeDeptItem[],
): T[] {
  const seen = new Set<string>();

  return items.reduce<T[]>((acc, item) => {
    const rawLabel = item.codeDept1?.trim();
    const value = normalizePipelineDeployEnvValue(rawLabel);

    if (!rawLabel || !value || seen.has(value)) {
      return acc;
    }

    seen.add(value);
    acc.push({ value, label: rawLabel } as T);
    return acc;
  }, []);
}

export function toPipelineRegistryOptions<T extends SelectOptionShape = SelectOptionShape>(
  items: PipelineCodeDeptItem[],
): T[] {
  const seen = new Set<string>();

  return items.reduce<T[]>((acc, item) => {
    const value = item.codeDept2?.trim();

    if (!value || seen.has(value.toLowerCase())) {
      return acc;
    }

    seen.add(value.toLowerCase());
    acc.push({ value, label: value } as T);
    return acc;
  }, []);
}

export function toPipelineClusterOptions<T extends SelectOptionShape = SelectOptionShape>(
  items: PipelineCodeDeptItem[],
  registry?: string,
): T[] {
  if (!hasTextValue(registry)) {
    return [];
  }

  const normalizedRegistry = registry!.trim().toLowerCase();
  const seen = new Set<string>();

  return items.reduce<T[]>((acc, item) => {
    const itemRegistry = item.codeDept2?.trim().toLowerCase();
    const value = item.codeDept3?.trim();

    if (itemRegistry !== normalizedRegistry || !value || seen.has(value.toLowerCase())) {
      return acc;
    }

    seen.add(value.toLowerCase());
    acc.push({ value, label: value } as T);
    return acc;
  }, []);
}
