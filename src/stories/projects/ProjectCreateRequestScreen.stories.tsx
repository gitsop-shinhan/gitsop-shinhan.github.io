import { type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ProjectCreateRequestScreen from '@/components/projects/project-create-request-screen';
import { MergeRequestStoryThemeDecorator } from '../merge-requests/theme-mode.decorator';
import { projectCreateRequestScenarios } from '../scenarios/projectCreateRequest.scenarios';
import { expect, userEvent, within } from 'storybook/test';

type StoryArgs = ComponentProps<typeof ProjectCreateRequestScreen> & {
  themeMode?: 'light' | 'dark';
};

function ProjectCreateRequestScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <MergeRequestStoryThemeDecorator themeMode={themeMode}>
      <ProjectCreateRequestScreen {...args} />
    </MergeRequestStoryThemeDecorator>
  );
}

const meta = {
  title: 'Routes/Projects/CreateRequest',
  component: ProjectCreateRequestScreenStoryShell,
  tags: ['!autodocs'],
  parameters: {
    docs: {
      disable: true,
    },
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectCreateRequestScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: projectCreateRequestScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: projectCreateRequestScenarios.emptyResult,
};

export const Error: Story = {
  args: projectCreateRequestScenarios.error,
};

export const SlowNetwork: Story = {
  args: projectCreateRequestScenarios.slowNetwork,
};

export const GeneratedNeedsCheck: Story = {
  args: projectCreateRequestScenarios.generatedNeedsCheck,
};

export const ClearsMemberSearchAfterSelect: Story = {
  args: projectCreateRequestScenarios.happyPath,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const overlay = within(canvasElement.ownerDocument.body);
    const searchInput = canvas.getByPlaceholderText('멤버 이름을 검색해 주세요.');

    await userEvent.click(searchInput);
    await userEvent.type(searchInput, '김');
    await userEvent.click(await overlay.findByText('김민수 (IT기획부)'));

    await expect(searchInput).toHaveValue('');
  },
};

export const DarkMode: Story = {
  args: {
    ...projectCreateRequestScenarios.happyPath,
    themeMode: 'dark',
  },
};
