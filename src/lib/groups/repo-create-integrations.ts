import {
  getRepositoryIntegrationPresentation,
  normalizeRepositoryIntegrationKey,
  type RepositoryIntegrationTooltipKey,
} from '@/lib/repository-integration-presentation';

export type RepoCreateIntegrationTooltipKey = RepositoryIntegrationTooltipKey;

export const DEFAULT_REPO_CREATE_INTEGRATION_KEYS = [
  'aiAssistants',
  'rinoSec',
  'mattermost',
  'bxmCheck',
] as const;

export type RepoCreateIntegrationOption = {
  value: string;
  label: string;
};

export const normalizeRepoCreateIntegrationKey = (value: unknown) => {
  return typeof value === 'string' ? value.trim() : '';
};

export const resolveRepoCreateIntegrationPresentation = (apiKey: string) => {
  return getRepositoryIntegrationPresentation(apiKey);
};

export const buildRepoCreateIntegrationOptions = (apiKeys: unknown[]) => {
  const seen = new Set<string>();

  return [...DEFAULT_REPO_CREATE_INTEGRATION_KEYS, ...apiKeys].reduce<RepoCreateIntegrationOption[]>((acc, apiKey) => {
    const normalizedKey = normalizeRepoCreateIntegrationKey(apiKey);

    if (!normalizedKey || seen.has(normalizedKey)) {
      return acc;
    }

    seen.add(normalizedKey);

    acc.push({
      value: normalizedKey,
      label: resolveRepoCreateIntegrationPresentation(normalizedKey).label,
    });

    return acc;
  }, []);
};

export const isRepoCreateMattermostIntegrationKey = (apiKey: string) => {
  return normalizeRepositoryIntegrationKey(apiKey) === 'mattermost';
};
