import type { Meta, StoryObj } from '@storybook/react';
import RepoSettingsScreen from '@/components/settings/repo-settings-screen';
import { settingsScenarios } from '../scenarios/settings.scenarios';

const meta = {
  title: 'Routes/Settings/RepoSettingsScreen',
  component: RepoSettingsScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof RepoSettingsScreen>;

export default meta;

type Story = StoryObj<typeof RepoSettingsScreen>;

export const HappyPath: Story = {
  args: settingsScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: settingsScenarios.emptyResult,
};

export const Error: Story = {
  args: settingsScenarios.error,
};

export const SlowNetwork: Story = {
  args: settingsScenarios.slowNetwork,
};
