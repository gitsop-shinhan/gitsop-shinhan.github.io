import type { Meta, StoryObj } from '@storybook/react';
import ProjectMilestoneDetailScreen from '@/components/projects/project-milestone-detail-screen';
import { projectMilestoneDetailScenarios } from '../scenarios/projectMilestoneDetail.scenarios';

const meta = {
  title: 'Routes/Projects/Milestone Detail Screen',
  component: ProjectMilestoneDetailScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectMilestoneDetailScreen>;

export default meta;

type Story = StoryObj<typeof ProjectMilestoneDetailScreen>;

export const HappyPath: Story = {
  args: projectMilestoneDetailScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: projectMilestoneDetailScenarios.emptyResult,
};

export const Error: Story = {
  args: projectMilestoneDetailScenarios.error,
};

export const SlowNetwork: Story = {
  args: projectMilestoneDetailScenarios.slowNetwork,
};
