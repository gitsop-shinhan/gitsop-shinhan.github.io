import type { Meta, StoryObj } from '@storybook/react';
import { ReadOnlyKanbanBoard, buildKanbanBoardStyleVars } from '@/components/common/kanban-board';
import { kanbanBoardScenarios } from '../scenarios/kanbanBoard.scenarios';

const lightBoardToken = {
  colorBgBase: '#ffffff',
  colorBgLayout: '#f5f5f5',
  colorBgContainer: '#ffffff',
  colorBgCard: '#ffffff',
  marginMD: 20,
  colorFill: '#f0f0f0',
  colorFillSecondary: '#f5f5f5',
  colorFillAlter: '#fafafa',
  colorBorder: '#d9d9d9',
  colorBorderSecondary: '#f0f0f0',
  colorText: '#141414',
  colorTextSecondary: '#595959',
  colorTextTertiary: '#8c8c8c',
  colorTextDisabled: '#bfbfbf',
  colorTextPlaceholder: '#bfbfbf',
  colorPrimary: '#1677ff',
  colorPrimaryBg: '#e6f4ff',
  colorPrimaryHover: '#4096ff',
  colorErrorBg: '#fff2f0',
  colorErrorBorder: '#ffccc7',
  colorErrorText: '#ff4d4f',
  colorSuccessBg: '#f6ffed',
  colorSuccessText: '#52c41a',
  colorWarningBg: '#fffbe6',
  colorWarningText: '#faad14',
  boxShadowSecondary: '0 6px 16px rgba(0, 0, 0, 0.08)',
  boxShadow: '0 9px 28px rgba(0, 0, 0, 0.12)',
} as never;

const darkBoardToken = {
  colorBgBase: '#101318',
  colorBgLayout: '#161b22',
  colorBgContainer: '#1f2630',
  colorBgCard: '#1c222b',
  marginMD: 20,
  colorFill: '#222a35',
  colorFillSecondary: '#273140',
  colorFillAlter: '#1a2029',
  colorBorder: '#303a46',
  colorBorderSecondary: '#2a333f',
  colorText: '#f5f5f5',
  colorTextSecondary: '#d0d7de',
  colorTextTertiary: '#95a1af',
  colorTextDisabled: '#6b7785',
  colorTextPlaceholder: '#6b7785',
  colorPrimary: '#408bff',
  colorPrimaryBg: '#11284a',
  colorPrimaryHover: '#69a3ff',
  colorErrorBg: '#3a1f1f',
  colorErrorBorder: '#6b2b2b',
  colorErrorText: '#ff9c9c',
  colorSuccessBg: '#1f3224',
  colorSuccessText: '#8fd67d',
  colorWarningBg: '#3b2f1e',
  colorWarningText: '#f4c26b',
  boxShadowSecondary: '0 6px 16px rgba(0, 0, 0, 0.2)',
  boxShadow: '0 9px 28px rgba(0, 0, 0, 0.32)',
} as never;

const meta = {
  title: 'Common/KanbanBoard',
  component: ReadOnlyKanbanBoard,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div style={{ ...buildKanbanBoardStyleVars(lightBoardToken), padding: 24 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReadOnlyKanbanBoard>;

export default meta;

type Story = StoryObj<typeof ReadOnlyKanbanBoard>;

export const ReadOnly: Story = {
  args: kanbanBoardScenarios.readOnly,
};

export const Interactive: Story = {
  args: kanbanBoardScenarios.interactive,
};

export const EmptyColumn: Story = {
  args: kanbanBoardScenarios.emptyColumn,
};

export const DarkMode: Story = {
  args: kanbanBoardScenarios.darkMode,
  decorators: [
    (Story) => (
      <div
        style={{
          background: '#101318',
          padding: 24,
          minHeight: '100vh',
          color: '#f5f5f5',
          ...buildKanbanBoardStyleVars(darkBoardToken),
        }}
      >
        <Story />
      </div>
    ),
  ],
};
