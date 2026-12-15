import type { Meta, StoryObj } from '@storybook/react';
import RepoDeploymentsPlaceholder from '@/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoDeploymentsPlaceholder';
import { repoDeploymentsPlaceholderScenarios } from '../scenarios/repoDeploymentsPlaceholder.scenarios';

const meta = {
  title: 'Repository/RepoDeploymentsPlaceholder',
  component: RepoDeploymentsPlaceholder,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof RepoDeploymentsPlaceholder>;

export default meta;

type Story = StoryObj<typeof RepoDeploymentsPlaceholder>;

export const Light: Story = {
  args: repoDeploymentsPlaceholderScenarios.light,
};

export const Dark: Story = {
  args: repoDeploymentsPlaceholderScenarios.dark,
};
