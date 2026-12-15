import type { Meta, StoryObj } from '@storybook/react';
import RepoTopTabs from '@/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoTopTabs';
import { repoTopTabsScenarios } from '../scenarios/repoTopTabs.scenarios';

const noop = () => {};

const meta = {
  title: 'Repository/RepoTopTabs',
  component: RepoTopTabs,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-page)', padding: '32px 120px' }}>
      <RepoTopTabs
        {...args}
        onTabClick={noop}
      />
    </div>
  ),
} satisfies Meta<typeof RepoTopTabs>;

export default meta;

type Story = StoryObj<typeof RepoTopTabs>;

export const HappyPath: Story = {
  args: repoTopTabsScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: repoTopTabsScenarios.emptyResult,
};

export const Error: Story = {
  args: repoTopTabsScenarios.error,
};

export const SlowNetwork: Story = {
  args: repoTopTabsScenarios.slowNetwork,
};
