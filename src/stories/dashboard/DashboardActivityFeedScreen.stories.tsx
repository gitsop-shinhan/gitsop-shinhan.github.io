import { type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import DashboardActivityFeedScreen from '@/components/dashboard/dashboard-activity-feed-screen';
import { dashboardActivityFeedScreenScenarios } from '../scenarios/dashboardActivityFeedScreen.scenarios';
import { DashboardStoryThemeDecorator, type DashboardStoryThemeMode } from './theme-mode.decorator';

type StoryArgs = ComponentProps<typeof DashboardActivityFeedScreen> & {
  themeMode?: DashboardStoryThemeMode;
};

function DashboardActivityFeedScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <DashboardStoryThemeDecorator themeMode={themeMode}>
      <div
        style={{
          minHeight: '100vh',
          padding: 24,
          background: '#f5f7fb',
        }}
      >
        <DashboardActivityFeedScreen {...args} />
      </div>
    </DashboardStoryThemeDecorator>
  );
}

const meta = {
  title: 'Dashboard/ActivityFeedScreen',
  component: DashboardActivityFeedScreenStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof DashboardActivityFeedScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: dashboardActivityFeedScreenScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: dashboardActivityFeedScreenScenarios.emptyResult,
};

export const Error: Story = {
  args: dashboardActivityFeedScreenScenarios.error,
};

export const Case1A: Story = {
  args: dashboardActivityFeedScreenScenarios.case1a,
};

export const Case1BMrApproval: Story = {
  args: dashboardActivityFeedScreenScenarios.case1bMrApproval,
};

export const Case1BPipelineFailed: Story = {
  args: dashboardActivityFeedScreenScenarios.case1bPipelineFailed,
};

export const Case1CAiCodeReview: Story = {
  args: dashboardActivityFeedScreenScenarios.case1cAiCodeReview,
};

export const Case2A: Story = {
  args: dashboardActivityFeedScreenScenarios.case2a,
};

export const Case2B: Story = {
  args: dashboardActivityFeedScreenScenarios.case2b,
};

export const Case2C: Story = {
  args: dashboardActivityFeedScreenScenarios.case2c,
};

export const Case2DTicket: Story = {
  args: dashboardActivityFeedScreenScenarios.case2dTicket,
};

export const Case2EMrComment: Story = {
  args: dashboardActivityFeedScreenScenarios.case2eMrComment,
};

export const Case2EDiffComment: Story = {
  args: dashboardActivityFeedScreenScenarios.case2eDiffComment,
};

export const Case2ELongMarkdownCollapsed: Story = {
  args: dashboardActivityFeedScreenScenarios.case2eLongMarkdownCollapsed,
};

export const Case2EMultiReplyCollapsed: Story = {
  args: dashboardActivityFeedScreenScenarios.case2eMultiReplyCollapsed,
};

export const Case2E: Story = {
  args: dashboardActivityFeedScreenScenarios.case2e,
};
