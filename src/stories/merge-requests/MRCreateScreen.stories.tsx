import { type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import MRCreateScreen from '@/components/merge-requests/mr-create-screen';
import { mergeRequestCreateScenarios } from '../scenarios/mergeRequestCreate.scenarios';
import { MergeRequestStoryThemeDecorator } from './theme-mode.decorator';
import { expect, userEvent, within } from 'storybook/test';

type StoryArgs = ComponentProps<typeof MRCreateScreen> & {
  themeMode?: 'light' | 'dark';
};

function MRCreateScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <MergeRequestStoryThemeDecorator themeMode={themeMode}>
      <MRCreateScreen {...args} />
    </MergeRequestStoryThemeDecorator>
  );
}

const meta = {
  title: 'Routes/MergeRequests/Create',
  component: MRCreateScreenStoryShell,
  tags: ['!autodocs'],
  parameters: {
    docs: {
      disable: true,
    },
    layout: 'fullscreen',
  },
} satisfies Meta<typeof MRCreateScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: mergeRequestCreateScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: mergeRequestCreateScenarios.emptyResult,
};

export const Error: Story = {
  args: mergeRequestCreateScenarios.error,
};

export const DuplicateBranchPair: Story = {
  args: mergeRequestCreateScenarios.duplicateBranchPair,
};

export const SlowNetwork: Story = {
  args: mergeRequestCreateScenarios.slowNetwork,
};

export const DescriptionLimit: Story = {
  args: mergeRequestCreateScenarios.descriptionLimit,
};

export const DarkMode: Story = {
  args: {
    ...mergeRequestCreateScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const DarkModeTaskPopupOpen: Story = {
  args: {
    ...mergeRequestCreateScenarios.emptyResult,
    themeMode: 'dark',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByPlaceholderText('티켓 검색 및 선택'));
    await expect(canvas.getByText('프로젝트(PMS) 선택')).toBeVisible();
  },
};

export const DirtyLeaveConfirm: Story = {
  args: mergeRequestCreateScenarios.dirtyLeaveConfirm,
  render: (args) => (
    <div>
      <button
        type="button"
        onClick={() => {
          window.history.pushState({}, '', '/storybook/mr-create-leave-target');
        }}
      >
        메뉴 이동
      </button>
      <MRCreateScreenStoryShell {...args} />
    </div>
  ),
};

export const MilestoneStatusExpired: Story = {
  args: mergeRequestCreateScenarios.milestoneStatusExpired,
};

export const MilestoneStatusCompleted: Story = {
  args: mergeRequestCreateScenarios.milestoneStatusCompleted,
};

export const MilestoneStatusInProgress: Story = {
  args: mergeRequestCreateScenarios.milestoneStatusInProgress,
};

export const MilestoneStatusNotStarted: Story = {
  args: mergeRequestCreateScenarios.milestoneStatusNotStarted,
};
