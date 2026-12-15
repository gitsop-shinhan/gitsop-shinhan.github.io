import type { Meta, StoryObj } from '@storybook/react';
import TableMR from '@/components/merge-requests/table-mr';
import { tableMRScenarios } from '../scenarios/tableMR.scenarios';

const meta = {
  title: 'Components/MergeRequests/TableMR',
  component: TableMR,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 24 }}>
        <div style={{ maxWidth: 1600, margin: '0 auto' }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof TableMR>;

export default meta;

type Story = StoryObj<typeof TableMR>;

export const HappyPath: Story = {
  args: tableMRScenarios.happyPath,
};

export const HighlightedTitle: Story = {
  args: tableMRScenarios.highlightedTitle,
};

export const ExternallyFiltered: Story = {
  args: tableMRScenarios.externallyFiltered,
};

export const UpdatedAtSortedAsc: Story = {
  args: tableMRScenarios.updatedAtSortedAsc,
};

export const EmptyResult: Story = {
  args: tableMRScenarios.emptyResult,
};

export const Error: Story = {
  args: tableMRScenarios.error,
};
