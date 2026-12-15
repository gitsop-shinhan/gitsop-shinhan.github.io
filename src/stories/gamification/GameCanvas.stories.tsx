import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button, Card, Flex, Typography } from 'antd';
import GameCanvas from '@/components/gamification/game-canvas';
import type { GameCanvasProps } from '@/components/gamification/game-canvas';
import { gameCanvasScenarios } from '../scenarios/gameCanvas.scenarios';

const meta = {
  title: 'Gamification/Game Canvas',
  component: GameCanvas,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof GameCanvas>;

export default meta;

type Story = StoryObj<typeof GameCanvas>;

function GameCanvasStoryPreview(args: GameCanvasProps) {
  const [rerenderCount, setRerenderCount] = useState(0);

  return (
    <Card style={{ width: 'fit-content' }}>
      <Flex vertical gap={16}>
        <Flex vertical gap={4}>
          <Typography.Text strong>Canvas Input Checklist</Typography.Text>
          <Typography.Text type="secondary">
            Click the canvas first, then use Arrow keys or WASD for movement and Enter or Space for select.
          </Typography.Text>
          <Typography.Text type="secondary">
            Use the button below to force a parent rerender while keeping the same canvas mounted.
          </Typography.Text>
        </Flex>

        <Flex align="center" gap={12}>
          <Button onClick={() => setRerenderCount((value) => value + 1)}>
            Force Parent Rerender
          </Button>
          <Typography.Text type="secondary">
            Parent rerenders: {rerenderCount}
          </Typography.Text>
        </Flex>

        <GameCanvas {...args} />
      </Flex>
    </Card>
  );
}

export const HappyPath: Story = {
  args: gameCanvasScenarios.happyPath,
  render: (args) => <GameCanvasStoryPreview {...args} />,
};

export const EmptyResult: Story = {
  args: gameCanvasScenarios.emptyResult,
  render: (args) => <GameCanvasStoryPreview {...args} />,
};

export const Error: Story = {
  args: gameCanvasScenarios.error,
  render: (args) => <GameCanvasStoryPreview {...args} />,
};
