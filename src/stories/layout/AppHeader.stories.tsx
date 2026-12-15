'use client';

import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Layout, Typography } from 'antd';
import AppHeader from '@/components/layout/app-header';
import { StorySession } from './StorySession';
import { ThemeOverrideProvider } from '@/lib/providers/theme-override-provider';
import { appHeaderScenarios } from '../scenarios/appHeader.scenarios';

type AppHeaderStoryArgs = ComponentProps<typeof AppHeader>;

function AppHeaderStoryShell(args: AppHeaderStoryArgs) {
  return (
    <ThemeOverrideProvider>
      <StorySession>
        <div style={{ minHeight: '100vh', background: '#f5f6fa' }}>
          <AppHeader {...args} />
          <Layout
            style={{
              paddingTop: 64,
              minHeight: '100vh',
              background: 'transparent',
            }}
          >
            <div style={{ padding: 24 }}>
              <Typography.Title level={4} style={{ marginTop: 0 }}>
                Header Preview
              </Typography.Title>
              <Typography.Paragraph type="secondary">
                Collapse 상태에 따라 좌측 상단 로고가 full/symbol로 전환되는지 확인합니다.
              </Typography.Paragraph>
              <div
                style={{
                  minHeight: 320,
                  borderRadius: 20,
                  border: '1px solid #d9e1f2',
                  background: 'linear-gradient(135deg, #ffffff 0%, #eef3ff 100%)',
                }}
              />
            </div>
          </Layout>
        </div>
      </StorySession>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Layout/Header/AppHeader',
  component: AppHeaderStoryShell,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/og/Gitlab/dashboard',
      },
    },
  },
} satisfies Meta<typeof AppHeaderStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: appHeaderScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: appHeaderScenarios.emptyResult,
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/og/Gitlab/dashboard',
      },
    },
  },
};

export const Error: Story = {
  args: appHeaderScenarios.error,
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/og/UnknownOrg/dashboard',
      },
    },
  },
};

export const SearchExperimentBothFix: Story = {
  args: appHeaderScenarios.bothFix,
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/og/Gitlab/groups',
      },
    },
  },
};
