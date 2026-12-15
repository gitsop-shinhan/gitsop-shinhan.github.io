import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Layout, Typography } from 'antd';
import Sidebar from '@/components/layout/sidebar';
import { sidebarScenarios } from '../scenarios/sidebar.scenarios';

type SidebarStoryArgs = {
  initialCollapsed: boolean;
  contentTitle: string;
};

function SidebarStoryShell({ initialCollapsed, contentTitle }: SidebarStoryArgs) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);

  const sidebarWidth = collapsed ? 76 : 236;

  return (
    <div style={{ minHeight: '100vh', background: '#f5f6fa' }}>
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          left: 0,
          height: 64,
          background: '#ffffff',
          borderBottom: '1px solid #e5e7eb',
          zIndex: 101,
        }}
      />
      <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
        <Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed} />
        <Layout
          style={{
            marginLeft: sidebarWidth,
            marginTop: 64,
            minHeight: 'calc(100vh - 64px)',
            transition: 'margin-left 0.2s ease',
            background: 'transparent',
          }}
        >
          <div style={{ padding: 24 }}>
            <Typography.Title level={4} style={{ marginTop: 0 }}>
              {contentTitle}
            </Typography.Title>
            <Typography.Paragraph type="secondary">
              사이드바의 펼침 상태를 전환하고, 선택 메뉴 스타일이 유지되는지 확인합니다.
            </Typography.Paragraph>
            <div
              style={{
                minHeight: 520,
                borderRadius: 20,
                border: '1px solid #d9e1f2',
                background: 'linear-gradient(135deg, #ffffff 0%, #eef3ff 100%)',
              }}
            />
          </div>
        </Layout>
      </Layout>
    </div>
  );
}

const meta = {
  title: 'Layout/Sidebar',
  component: SidebarStoryShell,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
    },
  },
} satisfies Meta<typeof SidebarStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    initialCollapsed: sidebarScenarios.happyPath.initialCollapsed,
    contentTitle: sidebarScenarios.happyPath.contentTitle,
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: sidebarScenarios.happyPath.navigation,
    },
  },
};

export const EmptyResult: Story = {
  args: {
    initialCollapsed: sidebarScenarios.emptyResult.initialCollapsed,
    contentTitle: sidebarScenarios.emptyResult.contentTitle,
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: sidebarScenarios.emptyResult.navigation,
    },
  },
};

export const Error: Story = {
  args: {
    initialCollapsed: sidebarScenarios.error.initialCollapsed,
    contentTitle: sidebarScenarios.error.contentTitle,
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: sidebarScenarios.error.navigation,
    },
  },
};
