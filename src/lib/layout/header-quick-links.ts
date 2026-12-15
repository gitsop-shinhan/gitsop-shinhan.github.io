export type HeaderQuickLinkItem = {
  key: string;
  serviceName: string;
  icon?: 'ecams' | 'shield' | 'aiReview';
  profileValue?: string;
  devUrl?: string;
  prodUrl?: string;
};

export const quickLinks: HeaderQuickLinkItem[] = [
  { key: 'dashboard', serviceName: 'Dashboard', icon: 'ecams', devUrl: '/og/Gitlab/dashboard' },
  { key: 'projects', serviceName: 'Projects', icon: 'shield', devUrl: '/og/Gitlab/projects' },
  { key: 'groups', serviceName: 'Repositories', icon: 'aiReview', devUrl: '/og/Gitlab/groups' },
];
