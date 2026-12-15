import type { Meta, StoryObj } from '@storybook/react';
import ProjectTaskListScreen from '@/components/projects/project-task-list-screen';
import { projectTaskListScenarios } from '../scenarios/projectTaskList.scenarios';

const meta = {
  title: 'Routes/Projects/Ticket List Screen',
  component: ProjectTaskListScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectTaskListScreen>;

export default meta;

type Story = StoryObj<typeof ProjectTaskListScreen>;

export const HappyPath: Story = {
  args: projectTaskListScenarios.happyPath,
};

export const CreatedToast: Story = {
  args: projectTaskListScenarios.createdToast,
};

export const EmptyResult: Story = {
  args: projectTaskListScenarios.emptyResult,
};

export const Error: Story = {
  args: projectTaskListScenarios.error,
};

export const SlowNetwork: Story = {
  args: projectTaskListScenarios.slowNetwork,
};

export const InlineEditError: Story = {
  args: projectTaskListScenarios.inlineEditError,
};

export const FilteredSelection: Story = {
  args: projectTaskListScenarios.filteredSelection,
};

export const ScrollableOptions: Story = {
  args: projectTaskListScenarios.scrollableOptions,
};
