import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import PipelineDatailScreen from '@/components/pipelines/pipeline-datail-screen';
import { pipelineDatailScenarios } from '../scenarios/pipelineDatail.scenarios';
import {
  PipelineStoryThemeDecorator,
  type PipelineStoryThemeMode,
} from './theme-mode.decorator';

type StoryArgs = ComponentProps<typeof PipelineDatailScreen> & {
  themeMode?: PipelineStoryThemeMode;
};

function PipelineDatailScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <PipelineStoryThemeDecorator themeMode={themeMode}>
      <PipelineDatailScreen {...args} />
    </PipelineStoryThemeDecorator>
  );
}

const meta = {
  title: 'Routes/Pipelines/Datail',
  component: PipelineDatailScreenStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof PipelineDatailScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...pipelineDatailScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...pipelineDatailScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const EmptyResult: Story = {
  args: {
    ...pipelineDatailScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const EmptyResultDark: Story = {
  args: {
    ...pipelineDatailScenarios.emptyResult,
    themeMode: 'dark',
  },
};

export const Error: Story = {
  args: {
    ...pipelineDatailScenarios.error,
    themeMode: 'light',
  },
};

export const ErrorDark: Story = {
  args: {
    ...pipelineDatailScenarios.error,
    themeMode: 'dark',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...pipelineDatailScenarios.slowNetwork,
    themeMode: 'light',
  },
};

export const SlowNetworkDark: Story = {
  args: {
    ...pipelineDatailScenarios.slowNetwork,
    themeMode: 'dark',
  },
};

export const FailedState: Story = {
  args: {
    ...pipelineDatailScenarios.failedState,
    themeMode: 'light',
  },
};

export const FailedStateDark: Story = {
  args: {
    ...pipelineDatailScenarios.failedState,
    themeMode: 'dark',
  },
};

export const PassedState: Story = {
  args: {
    ...pipelineDatailScenarios.passedState,
    themeMode: 'light',
  },
};

export const PassedStateDark: Story = {
  args: {
    ...pipelineDatailScenarios.passedState,
    themeMode: 'dark',
  },
};
