import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import DashboardPersonalPanel from '@/components/dashboard/dashboard-personal-panel';
import { dashboardPersonalPanelScenarios } from '../scenarios/dashboardPersonalPanel.scenarios';

const meta = {
  title: 'Dashboard/DashboardPersonalPanel',
  component: DashboardPersonalPanel,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ minHeight: '100vh', padding: 24, background: 'var(--color-bg-layout)' }}>
      <Card
        style={{
          maxWidth: 760,
          margin: '0 auto',
          borderRadius: 'var(--ant-border-radius-lg)',
          padding: 0,
        }}
      >
        <DashboardPersonalPanel {...args} />
      </Card>
    </div>
  ),
} satisfies Meta<typeof DashboardPersonalPanel>;

export default meta;

type Story = StoryObj<typeof DashboardPersonalPanel>;

export const HappyPath: Story = {
  args: dashboardPersonalPanelScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: dashboardPersonalPanelScenarios.emptyResult,
};

export const Error: Story = {
  args: dashboardPersonalPanelScenarios.error,
};

export const MinimumQuarterReached: Story = {
  args: dashboardPersonalPanelScenarios.minimumQuarterReached,
};

export const GamificationView: Story = {
  args: dashboardPersonalPanelScenarios.gamificationView,
};

export const GamificationTutorialView: Story = {
  args: dashboardPersonalPanelScenarios.gamificationTutorialView,
};

export const SlowNetwork: Story = {
  args: dashboardPersonalPanelScenarios.slowNetwork,
};
