export type RepositoryIntegrationTooltipKey =
  | 'techAi'
  | 'jikirino'
  | 'mattermost'
  | 'bxm';

type RepositoryIntegrationDefinition = {
  label: string;
  tooltipKey?: RepositoryIntegrationTooltipKey;
};

const KNOWN_REPOSITORY_INTEGRATIONS: Record<string, RepositoryIntegrationDefinition> = {
  aiassistants: {
    label: 'Tech AI',
    tooltipKey: 'techAi',
  },
  rinosec: {
    label: 'Jikirino',
    tooltipKey: 'jikirino',
  },
  mattermost: {
    label: 'Mattermost',
    tooltipKey: 'mattermost',
  },
  bxmcheck: {
    label: 'BXM',
    tooltipKey: 'bxm',
  },
};

export const normalizeRepositoryIntegrationKey = (value: unknown) => {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
};

export const getRepositoryIntegrationPresentation = (apiKey: string) => {
  const key = normalizeRepositoryIntegrationKey(apiKey);
  const definition = KNOWN_REPOSITORY_INTEGRATIONS[key];

  return {
    key,
    label: definition?.label ?? key,
    tooltipKey: definition?.tooltipKey,
  };
};
