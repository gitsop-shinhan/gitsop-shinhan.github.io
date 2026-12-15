import type { Meta, StoryObj } from '@storybook/react';
import RepositoryRefSelect from '@/components/repository/repository-ref-select';
import { repositoryRefSelectScenarios } from '../scenarios/repositoryRefSelect.scenarios';

const meta = {
  title: 'Repository/Ref Select',
  component: RepositoryRefSelect,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof RepositoryRefSelect>;

export default meta;

type Story = StoryObj<typeof RepositoryRefSelect>;

export const HappyPath: Story = {
  args: repositoryRefSelectScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: repositoryRefSelectScenarios.emptyResult,
};

export const Error: Story = {
  args: repositoryRefSelectScenarios.error,
};

export const SlowNetwork: Story = {
  args: repositoryRefSelectScenarios.slowNetwork,
};

export const CommitSnapshot: Story = {
  args: repositoryRefSelectScenarios.commitSnapshot,
};
