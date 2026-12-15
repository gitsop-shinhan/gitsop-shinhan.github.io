import type { RepoDeploymentsPlaceholderProps } from '@/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoDeploymentsPlaceholder';

export const repoDeploymentsPlaceholderScenarios = {
  light: {} satisfies RepoDeploymentsPlaceholderProps,
  dark: {
    forceDark: true,
  } satisfies RepoDeploymentsPlaceholderProps,
};
