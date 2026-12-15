import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DashboardNoticeBoardModal from '@/components/dashboard/dashboard-personal-panel/dashboard-notice-board-modal';
import { dashboardNoticeBoardModalScenarios } from '../scenarios/dashboardNoticeBoardModal.scenarios';

function DashboardNoticeBoardModalStory(props: ComponentProps<typeof DashboardNoticeBoardModal>) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <DashboardNoticeBoardModal {...props} />
    </QueryClientProvider>
  );
}

const meta = {
  title: 'Dashboard/DashboardNoticeBoardModal',
  component: DashboardNoticeBoardModalStory,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => <DashboardNoticeBoardModalStory {...args} />,
  args: {
    onClose: () => {},
  },
} satisfies Meta<typeof DashboardNoticeBoardModalStory>;

export default meta;

type Story = StoryObj<typeof DashboardNoticeBoardModalStory>;

export const HappyPath: Story = {
  args: dashboardNoticeBoardModalScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: dashboardNoticeBoardModalScenarios.emptyResult,
};

export const Error: Story = {
  args: dashboardNoticeBoardModalScenarios.error,
};

export const SlowNetwork: Story = {
  args: dashboardNoticeBoardModalScenarios.slowNetwork,
};
