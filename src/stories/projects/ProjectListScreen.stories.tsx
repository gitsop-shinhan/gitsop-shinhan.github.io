import type { Meta, StoryObj } from '@storybook/react';
import ProjectListScreen from '@/components/projects/project-list-screen';
import { projectListScenarios } from '../scenarios/projectList.scenarios';

const meta = {
  title: 'Routes/Projects/Screen',
  component: ProjectListScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectListScreen>;

export default meta;

type Story = StoryObj<typeof ProjectListScreen>;

export const HappyPath: Story = {
  args: projectListScenarios.happyPath,
};

export const RequestedTab: Story = {
  args: projectListScenarios.requestedTab,
};

export const ReasonModal: Story = {
  args: projectListScenarios.reasonModal,
};

export const CancelRequestError: Story = {
  args: projectListScenarios.cancelRequestError,
};

export const EmptyResult: Story = {
  args: projectListScenarios.emptyResult,
};

export const Error: Story = {
  args: projectListScenarios.error,
};

export const SlowNetwork: Story = {
  args: projectListScenarios.slowNetwork,
};
