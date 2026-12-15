import { type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import DashboardActivityThreadPanel from '@/components/dashboard/dashboard-activity-thread-panel';
import { dashboardActivityThreadPanelScenarios } from '../scenarios/dashboardActivityThreadPanel.scenarios';
import { DashboardStoryThemeDecorator, type DashboardStoryThemeMode } from './theme-mode.decorator';

type StoryArgs = ComponentProps<typeof DashboardActivityThreadPanel> & {
  themeMode?: DashboardStoryThemeMode;
};

function DashboardActivityThreadPanelStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <DashboardStoryThemeDecorator themeMode={themeMode}>
      <div
        style={{
          minHeight: '100vh',
          padding: 24,
          background: 'var(--color-bg-layout)',
        }}
      >
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <DashboardActivityThreadPanel {...args} />
        </div>
      </div>
    </DashboardStoryThemeDecorator>
  );
}

const meta = {
  title: 'Dashboard/ActivityThreadPanel',
  component: DashboardActivityThreadPanelStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof DashboardActivityThreadPanelStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: dashboardActivityThreadPanelScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: dashboardActivityThreadPanelScenarios.emptyResult,
};

export const Error: Story = {
  args: dashboardActivityThreadPanelScenarios.error,
};

export const Case1A: Story = {
  args: dashboardActivityThreadPanelScenarios.case1a,
};

export const Case1BMrApproval: Story = {
  args: dashboardActivityThreadPanelScenarios.case1bMrApproval,
};

export const Case1BPipelineFailed: Story = {
  args: dashboardActivityThreadPanelScenarios.case1bPipelineFailed,
};

export const Case1CAiCodeReview: Story = {
  args: dashboardActivityThreadPanelScenarios.case1cAiCodeReview,
};

export const Case2A: Story = {
  args: dashboardActivityThreadPanelScenarios.case2a,
};

export const Case2B: Story = {
  args: dashboardActivityThreadPanelScenarios.case2b,
};

export const Case2C: Story = {
  args: dashboardActivityThreadPanelScenarios.case2c,
};

export const Case2DTicket: Story = {
  args: dashboardActivityThreadPanelScenarios.case2dTicket,
};

export const Case2EMrComment: Story = {
  args: dashboardActivityThreadPanelScenarios.case2eMrComment,
};

export const Case2EDiffComment: Story = {
  args: dashboardActivityThreadPanelScenarios.case2eDiffComment,
};

export const Case2ELongMarkdownCollapsed: Story = {
  args: dashboardActivityThreadPanelScenarios.case2eLongMarkdownCollapsed,
};

export const Case2EMultiReplyCollapsed: Story = {
  args: dashboardActivityThreadPanelScenarios.case2eMultiReplyCollapsed,
};

export const Case2E: Story = {
  args: dashboardActivityThreadPanelScenarios.case2e,
};
