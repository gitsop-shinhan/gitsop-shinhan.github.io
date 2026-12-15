import type { Meta, StoryObj } from '@storybook/react';
import ProjectMilestoneFormScreen from '@/components/projects/project-milestone-form-screen';
import { projectMilestoneFormScenarios } from '../scenarios/projectMilestoneForm.scenarios';

const meta = {
  title: 'Routes/Projects/Milestone Form Screen',
  component: ProjectMilestoneFormScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectMilestoneFormScreen>;

export default meta;

type Story = StoryObj<typeof ProjectMilestoneFormScreen>;

export const HappyPath: Story = {
  args: projectMilestoneFormScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: projectMilestoneFormScenarios.emptyResult,
};

export const Error: Story = {
  args: projectMilestoneFormScenarios.error,
};

export const SlowNetwork: Story = {
  args: projectMilestoneFormScenarios.slowNetwork,
};
