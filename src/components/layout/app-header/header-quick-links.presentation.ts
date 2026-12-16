type HeaderQuickLinkEnvironmentKey = 'prod' | 'dev';
type HeaderQuickLinkEnvironmentSource = {
  prodUrl?: string;
  devUrl?: string;
};

export type HeaderQuickLinkEnvironmentLabels = {
  prod: string;
  dev: string;
};

export type HeaderQuickLinkEnvironmentButton = {
  key: HeaderQuickLinkEnvironmentKey;
  label: string;
  url?: string;
  disabled: boolean;
};

export const DEFAULT_HEADER_QUICK_LINK_ENVIRONMENT_LABELS: HeaderQuickLinkEnvironmentLabels = {
  prod: 'Production',
  dev: 'Development',
};

export const buildHeaderQuickLinkEnvironmentButtons = (
  item: HeaderQuickLinkEnvironmentSource,
  labels: HeaderQuickLinkEnvironmentLabels = DEFAULT_HEADER_QUICK_LINK_ENVIRONMENT_LABELS,
  disabled = false,
): HeaderQuickLinkEnvironmentButton[] => {
  return [
    {
      key: 'prod',
      label: labels.prod,
      url: item.prodUrl,
      disabled: disabled || !item.prodUrl,
    },
    {
      key: 'dev',
      label: labels.dev,
      url: item.devUrl,
      disabled: disabled || !item.devUrl,
    },
  ];
};

export const getHeaderQuickLinkInitials = (serviceName: string) => {
  const normalized = serviceName.trim();
  if (!normalized) {
    return '?';
  }

  const words = normalized.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase();
  }

  return Array.from(normalized).slice(0, 2).join('').toUpperCase();
};
