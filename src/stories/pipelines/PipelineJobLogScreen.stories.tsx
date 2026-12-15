import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import PipelineJobLogScreen from '@/components/pipelines/pipeline-job-log-screen';
import { pipelineJobLogScenarios } from '../scenarios/pipelineJobLog.scenarios';
import {
  PipelineStoryThemeDecorator,
  type PipelineStoryThemeMode,
} from './theme-mode.decorator';

type StoryArgs = ComponentProps<typeof PipelineJobLogScreen> & {
  themeMode?: PipelineStoryThemeMode;
};

function PipelineJobLogScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <PipelineStoryThemeDecorator themeMode={themeMode}>
      <PipelineJobLogScreen {...args} />
    </PipelineStoryThemeDecorator>
  );
}

const meta = {
  title: 'Routes/Pipelines/JobLog',
  component: PipelineJobLogScreenStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof PipelineJobLogScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...pipelineJobLogScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...pipelineJobLogScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const EmptyResult: Story = {
  args: {
    ...pipelineJobLogScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const EmptyResultDark: Story = {
  args: {
    ...pipelineJobLogScenarios.emptyResult,
    themeMode: 'dark',
  },
};

export const Error: Story = {
  args: {
    ...pipelineJobLogScenarios.error,
    themeMode: 'light',
  },
};

export const ErrorDark: Story = {
  args: {
    ...pipelineJobLogScenarios.error,
    themeMode: 'dark',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...pipelineJobLogScenarios.slowNetwork,
    themeMode: 'light',
  },
};

export const SlowNetworkDark: Story = {
  args: {
    ...pipelineJobLogScenarios.slowNetwork,
    themeMode: 'dark',
  },
};
