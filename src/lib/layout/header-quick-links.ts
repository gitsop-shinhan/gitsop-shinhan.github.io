export type HeaderQuickLinkItem = {
  key: string;
  serviceName: string;
  profileValue?: string;
  devUrl?: string;
  prodUrl?: string;
};

export const quickLinks: HeaderQuickLinkItem[] = [
  { key: 'dashboard', serviceName: 'Dashboard', devUrl: '/og/Gitlab/dashboard' },
  { key: 'projects', serviceName: 'Projects', devUrl: '/og/Gitlab/projects' },
  { key: 'groups', serviceName: 'Repositories', devUrl: '/og/Gitlab/groups' },
];
