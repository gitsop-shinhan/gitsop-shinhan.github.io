import type { Meta, StoryObj } from '@storybook/react';
import ProjectMilestoneTicketFormScreen from '@/components/projects/project-milestone-ticket-form-screen';
import { projectMilestoneTicketFormScenarios } from '../scenarios/projectMilestoneTicketForm.scenarios';

const meta = {
  title: 'Routes/Projects/Milestone Ticket Form Screen',
  component: ProjectMilestoneTicketFormScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectMilestoneTicketFormScreen>;

export default meta;

type Story = StoryObj<typeof ProjectMilestoneTicketFormScreen>;

export const HappyPath: Story = {
  args: projectMilestoneTicketFormScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: projectMilestoneTicketFormScenarios.emptyResult,
};

export const Error: Story = {
  args: projectMilestoneTicketFormScenarios.error,
};

export const SlowNetwork: Story = {
  args: projectMilestoneTicketFormScenarios.slowNetwork,
};
