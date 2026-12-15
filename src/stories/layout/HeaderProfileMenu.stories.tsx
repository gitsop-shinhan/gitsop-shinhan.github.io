import type { Meta, StoryObj } from '@storybook/react';
import { Flex } from 'antd';
import HeaderProfileMenu from '@/components/layout/app-header/header-profile-menu';
import { headerProfileMenuScenarios } from '../scenarios/headerProfileMenu.scenarios';

const meta = {
  title: 'Layout/Header/ProfileMenu',
  component: HeaderProfileMenu,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <Flex
      align="center"
      justify="center"
      style={{
        minHeight: '100vh',
        background: 'var(--color-bg-page)',
      }}
    >
      <HeaderProfileMenu {...args} />
    </Flex>
  ),
} satisfies Meta<typeof HeaderProfileMenu>;

export default meta;

type Story = StoryObj<typeof HeaderProfileMenu>;

export const HappyPath: Story = {
  args: headerProfileMenuScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: headerProfileMenuScenarios.emptyResult,
};

export const Error: Story = {
  args: headerProfileMenuScenarios.error,
};
