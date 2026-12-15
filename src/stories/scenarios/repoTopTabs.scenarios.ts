import type {
  RepoTopTabItem,
  RepoTopTabKey,
  RepoTopTabsProps,
} from '@/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoTopTabs';

const baseItems: RepoTopTabItem[] = [
  { key: 'files', label: 'Files' },
  { key: 'merge-requests', label: 'Merge Requests' },
  { key: 'deployments', label: '운영이관', iconName: 'ShiIconUpload' },
  { key: 'pipelines', label: 'Pipelines' },
  { key: 'commits', label: 'Commits' },
  { key: 'branches', label: 'Branches' },
  { key: 'git-graph', label: 'Git Graph' },
  { key: 'tags', label: 'Tags' },
  { key: 'security', label: 'Security' },
];

const managerItems: RepoTopTabItem[] = [
  ...baseItems,
  { key: 'settings', label: 'Settings' },
];

type RepoTopTabsStoryArgs = Pick<
  RepoTopTabsProps,
  'activeKey' | 'items'
>;

const createScenario = (
  activeKey: RepoTopTabKey,
  items: RepoTopTabItem[],
): RepoTopTabsStoryArgs => ({
  activeKey,
  items,
});

export const repoTopTabsScenarios = {
  happyPath: createScenario('files', baseItems),
  emptyResult: createScenario('deployments', baseItems),
  error: createScenario('security', baseItems),
  slowNetwork: createScenario('deployments', managerItems),
};
