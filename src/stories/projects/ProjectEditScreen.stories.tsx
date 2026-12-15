import type { Meta, StoryObj } from '@storybook/react';
import ProjectEditScreen from '@/components/projects/project-edit-screen';
import { projectEditScenarios } from '../scenarios/projectEdit.scenarios';

const meta = {
  title: 'Routes/Projects/Edit Screen',
  component: ProjectEditScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectEditScreen>;

export default meta;

type Story = StoryObj<typeof ProjectEditScreen>;

export const HappyPath: Story = {
  args: projectEditScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: projectEditScenarios.emptyResult,
};

export const Error: Story = {
  args: projectEditScenarios.error,
};
