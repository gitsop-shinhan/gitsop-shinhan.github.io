import type { Meta, StoryObj } from '@storybook/react';
import GroupSearchResults from '@/app/og/[organizationCode]/groups/_components/GroupSearchResults';
import { groupSearchResultsScenarios } from '../scenarios/groupSearchResults.scenarios';

const meta = {
  title: 'Groups/GroupSearchResults',
  component: GroupSearchResults,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: '100vh', padding: 32, background: '#f5f6fa' }}>
        <div style={{ maxWidth: 1082, margin: '0 auto' }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof GroupSearchResults>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: groupSearchResultsScenarios.happyPath,
};

export const Paginated: Story = {
  args: groupSearchResultsScenarios.paginated,
};

export const EmptyResult: Story = {
  args: groupSearchResultsScenarios.emptyResult,
};

export const Error: Story = {
  args: groupSearchResultsScenarios.error,
};
