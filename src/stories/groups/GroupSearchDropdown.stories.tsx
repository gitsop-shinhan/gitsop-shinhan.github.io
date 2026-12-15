import type { Meta, StoryObj } from '@storybook/react';
import { Flex } from 'antd';
import GroupSearchDropdown from '@/app/og/[organizationCode]/groups/_components/GroupSearchDropdown';
import { groupSearchDropdownScenarios } from '../scenarios/groupSearchDropdown.scenarios';

const meta = {
  title: 'Groups/GroupSearchDropdown',
  component: GroupSearchDropdown,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <Flex
      align="center"
      justify="center"
      style={{
        minHeight: '100vh',
        background: '#f5f6fa',
      }}
    >
      <GroupSearchDropdown {...args} />
    </Flex>
  ),
} satisfies Meta<typeof GroupSearchDropdown>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: groupSearchDropdownScenarios.happyPath,
};

export const BrowseOnFocus: Story = {
  args: groupSearchDropdownScenarios.browseOnFocus,
};

export const SelectedDisplay: Story = {
  args: groupSearchDropdownScenarios.selectedDisplay,
};

export const SelectorMode: Story = {
  args: groupSearchDropdownScenarios.selectorMode,
};

export const SelectorModeSlowNetwork: Story = {
  args: groupSearchDropdownScenarios.selectorModeSlowNetwork,
};

export const EmptyResult: Story = {
  args: groupSearchDropdownScenarios.emptyResult,
};

export const Error: Story = {
  args: groupSearchDropdownScenarios.error,
};

export const SlowNetwork: Story = {
  args: groupSearchDropdownScenarios.slowNetwork,
};

export const ImeFix: Story = {
  args: groupSearchDropdownScenarios.imeFix,
};
