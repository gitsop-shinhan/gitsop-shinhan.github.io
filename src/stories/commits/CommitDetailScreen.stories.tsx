import type { Meta, StoryObj } from '@storybook/react';
import type { ComponentProps } from 'react';
import CommitDetailScreen from '@/components/commits/commit-detail-screen';
import { commitDetailScreenScenarios } from '../scenarios/commitDetailScreen.scenarios';
import { MergeRequestStoryThemeDecorator } from '../merge-requests/theme-mode.decorator';

type CommitDetailStoryArgs = ComponentProps<typeof CommitDetailScreen> & {
  themeMode?: 'light' | 'dark';
};

const meta = {
  title: 'Commits/CommitDetailScreen',
  component: CommitDetailScreen,
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ themeMode = 'light', ...args }: CommitDetailStoryArgs) => (
    <MergeRequestStoryThemeDecorator themeMode={themeMode}>
      <div style={{ padding: 24, overflowX: 'auto' }}>
        <div style={{ minWidth: 1280, maxWidth: 1440, margin: '0 auto' }}>
          <CommitDetailScreen {...args} />
        </div>
      </div>
    </MergeRequestStoryThemeDecorator>
  ),
} satisfies Meta<CommitDetailStoryArgs>;

export default meta;

type Story = StoryObj<CommitDetailStoryArgs>;

export const HappyPath: Story = {
  args: {
    ...commitDetailScreenScenarios.happyPath,
    themeMode: 'light',
  },
};

export const EmptyResult: Story = {
  args: {
    ...commitDetailScreenScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  args: {
    ...commitDetailScreenScenarios.error,
    themeMode: 'light',
  },
};

export const DarkMode: Story = {
  args: {
    ...commitDetailScreenScenarios.happyPath,
    themeMode: 'dark',
  },
};
