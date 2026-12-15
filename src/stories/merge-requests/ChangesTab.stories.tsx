import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import ChangesTab from '@/components/merge-requests/mr-detail-screen/tabs/changes-tab';
import { changesTabScenarios } from '../scenarios/changesTab.scenarios';

const meta = {
  title: 'MergeRequests/ChangesTab',
  component: ChangesTab,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ padding: 24, background: '#f5f5f7', minHeight: '100vh' }}>
      <Card style={{ maxWidth: 1440, margin: '0 auto', borderRadius: 16 }}>
        <ChangesTab {...args} />
      </Card>
    </div>
  ),
} satisfies Meta<typeof ChangesTab>;

export default meta;

type Story = StoryObj<typeof ChangesTab>;

export const HappyPath: Story = {
  args: changesTabScenarios.happyPath,
};

export const FigmaCollapsedSplit: Story = {
  args: changesTabScenarios.figmaCollapsedSplit,
};

export const FigmaExpandedSplit: Story = {
  args: changesTabScenarios.figmaExpandedSplit,
};

export const FigmaExpandedInline: Story = {
  args: changesTabScenarios.figmaExpandedInline,
};

export const SecondaryFileFocused: Story = {
  args: changesTabScenarios.secondaryFileFocused,
};

export const LongDiffCollapsed: Story = {
  args: changesTabScenarios.longDiffCollapsed,
};

export const EmptyResult: Story = {
  args: changesTabScenarios.emptyResult,
};

export const Error: Story = {
  args: changesTabScenarios.error,
};

export const StaleLineEdit: Story = {
  args: changesTabScenarios.staleLineEdit,
};

export const LegacyComment: Story = {
  args: changesTabScenarios.legacyComment,
};
