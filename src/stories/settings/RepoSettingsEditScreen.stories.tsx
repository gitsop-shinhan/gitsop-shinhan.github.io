import type { Meta, StoryObj } from '@storybook/react';
import RepoSettingsEditScreen from '@/components/settings/repo-settings-edit-screen';
import { settingsEditScenarios } from '../scenarios/settings-edit.scenarios';

const meta = {
  title: 'Routes/Settings/RepoSettingsEditScreen',
  component: RepoSettingsEditScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof RepoSettingsEditScreen>;

export default meta;

type Story = StoryObj<typeof RepoSettingsEditScreen>;

export const HappyPath: Story = {
  args: settingsEditScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: settingsEditScenarios.emptyResult,
};

export const Error: Story = {
  args: settingsEditScenarios.error,
};

export const SlowNetwork: Story = {
  args: settingsEditScenarios.slowNetwork,
};
