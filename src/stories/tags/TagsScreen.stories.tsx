import type { Meta, StoryObj } from '@storybook/react';
import TagsScreen from '@/components/tags/tags-screen';
import { tagsScenarios } from '../scenarios/tags.scenarios';

const meta = {
  title: 'Routes/Tags/Screen',
  component: TagsScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof TagsScreen>;

export default meta;

type Story = StoryObj<typeof TagsScreen>;

export const HappyPath: Story = {
  args: tagsScenarios.happyPath,
};

export const CreateModalTypeSwitch: Story = {
  args: tagsScenarios.createModalTypeSwitch,
  parameters: {
    docs: {
      description: {
        story: '태그 생성 버튼으로 모달을 연 뒤 브랜치와 커밋 SHA 타입을 번갈아 전환하면 이전 커밋 SHA가 남지 않는지 확인하는 회귀 스토리입니다.',
      },
    },
  },
};

export const EmptyResult: Story = {
  args: tagsScenarios.emptyResult,
};

export const Error: Story = {
  args: tagsScenarios.error,
};

export const SlowNetwork: Story = {
  args: tagsScenarios.slowNetwork,
};
