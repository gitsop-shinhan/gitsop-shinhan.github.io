import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import FileTreeSidebar from '@/components/common/file-tree-sidebar';
import { fileTreeViewerScenarios } from '../scenarios/fileTreeViewer.scenarios';

const meta = {
  title: 'Common/FileTreeSidebar',
  component: FileTreeSidebar,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ padding: 24, background: '#f5f5f7', minHeight: '100vh' }}>
      <Card style={{ maxWidth: 360, margin: '0 auto', borderRadius: 16 }}>
        <div style={{ height: 560 }}>
          <FileTreeSidebar title="Files" {...args} />
        </div>
      </Card>
    </div>
  ),
} satisfies Meta<typeof FileTreeSidebar>;

export default meta;

type Story = StoryObj<typeof FileTreeSidebar>;

export const HappyPath: Story = {
  args: fileTreeViewerScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: fileTreeViewerScenarios.emptyResult,
};

export const SlowNetwork: Story = {
  args: fileTreeViewerScenarios.slowNetwork,
};
