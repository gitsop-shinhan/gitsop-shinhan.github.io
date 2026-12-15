import type { Meta, StoryObj } from '@storybook/react';
import { Flex } from 'antd';
import HeaderRepositorySearch from '@/components/layout/app-header/header-repository-search';
import { headerRepositorySearchScenarios } from '../scenarios/headerRepositorySearch.scenarios';

const meta = {
  title: 'Layout/Header/RepositorySearch',
  component: HeaderRepositorySearch,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <Flex
      align="center"
      justify="center"
      style={{
        minHeight: '100vh',
        background: 'var(--color-bg-header)',
      }}
    >
      <HeaderRepositorySearch {...args} />
    </Flex>
  ),
} satisfies Meta<typeof HeaderRepositorySearch>;

export default meta;

type Story = StoryObj<typeof HeaderRepositorySearch>;

export const HappyPath: Story = {
  args: headerRepositorySearchScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: headerRepositorySearchScenarios.emptyResult,
};

export const Error: Story = {
  args: headerRepositorySearchScenarios.error,
};

export const SlowNetwork: Story = {
  args: headerRepositorySearchScenarios.slowNetwork,
};

export const ImeFix: Story = {
  args: headerRepositorySearchScenarios.imeFix,
};
