import type { Meta, StoryObj } from '@storybook/react';
import ProjectMilestoneTicketDetailScreen from '@/components/projects/project-milestone-ticket-detail-screen';
import { projectMilestoneTicketDetailScenarios } from '../scenarios/projectMilestoneTicketDetail.scenarios';

const meta = {
  title: 'Routes/Projects/Milestone Ticket Detail Screen',
  component: ProjectMilestoneTicketDetailScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectMilestoneTicketDetailScreen>;

export default meta;

type Story = StoryObj<typeof ProjectMilestoneTicketDetailScreen>;

export const HappyPath: Story = {
  args: projectMilestoneTicketDetailScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: projectMilestoneTicketDetailScenarios.emptyResult,
};

export const Error: Story = {
  args: projectMilestoneTicketDetailScenarios.error,
};

export const SlowNetwork: Story = {
  args: projectMilestoneTicketDetailScenarios.slowNetwork,
};
