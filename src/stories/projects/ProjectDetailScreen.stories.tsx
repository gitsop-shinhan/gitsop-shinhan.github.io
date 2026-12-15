import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ProjectDetailScreen from '@/components/projects/project-detail-screen';
import { MergeRequestStoryThemeDecorator } from '../merge-requests/theme-mode.decorator';
import { projectDetailScenarios } from '../scenarios/projectDetail.scenarios';

const meta = {
  title: 'Routes/Projects/Detail Screen',
  component: ProjectDetailScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectDetailScreen>;

export default meta;

type Story = StoryObj<typeof ProjectDetailScreen>;

const renderWithTheme = (
  args: ComponentProps<typeof ProjectDetailScreen>,
  themeMode: 'light' | 'dark' = 'light',
) => (
  <MergeRequestStoryThemeDecorator themeMode={themeMode}>
    <ProjectDetailScreen {...args} />
  </MergeRequestStoryThemeDecorator>
);

export const HappyPath: Story = {
  render: (args) => renderWithTheme(args, 'light'),
  args: projectDetailScenarios.happyPath,
};

export const HappyPathDark: Story = {
  render: (args) => renderWithTheme(args, 'dark'),
  args: projectDetailScenarios.happyPath,
};

export const NonGCodeSync: Story = {
  render: (args) => renderWithTheme(args, 'light'),
  args: projectDetailScenarios.nonGCodeSync,
};

export const EmptyResult: Story = {
  render: (args) => renderWithTheme(args, 'light'),
  args: projectDetailScenarios.emptyResult,
};

export const Error: Story = {
  render: (args) => renderWithTheme(args, 'light'),
  args: projectDetailScenarios.error,
};

export const MemberError: Story = {
  render: (args) => renderWithTheme(args, 'light'),
  args: projectDetailScenarios.memberError,
};

export const LongMembers: Story = {
  render: (args) => renderWithTheme(args, 'light'),
  args: projectDetailScenarios.longMembers,
};
