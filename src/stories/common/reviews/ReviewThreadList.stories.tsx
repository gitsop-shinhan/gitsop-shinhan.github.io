import type { ComponentProps } from 'react';
import { Card, Flex, Typography } from 'antd';
import ReviewThreadList from '../../../components/common/reviews/review-thread-list';
import type { ReviewThread } from '@/types/review';

type StoryArgs = ComponentProps<typeof ReviewThreadList> & {
  containerWidth: number;
  maxWidth: number;
};

const threads: ReviewThread[] = [
  {
    id: 201,
    status: 'open',
    reviews: [
      {
        id: 201,
        parentId: 0,
        mrInfoSeq: '1001',
        userId: 'u1',
        userNm: 'Yuna Park',
        userProfiles: '',
        reviewText: {
          type: 'text',
          comment: '전체적인 흐름은 좋아요. 다만 변수 네이밍만 조금 더 명확했으면 합니다.',
        },
        createAt: '2026-02-03T09:20:00Z',
      },
    ],
  },
  {
    id: 202,
    status: 'resolved',
    line: { side: 'new', lineNumber: 42 },
    position: {
      positionType: 'text',
      baseSha: 'base-sha',
      startSha: 'start-sha',
      headSha: 'head-sha',
      oldPath: 'src/user.ts',
      newPath: 'src/user.ts',
      newLine: 42,
      oldLine: 40,
    },
    reviews: [
      {
        id: 202,
        parentId: 0,
        mrInfoSeq: '1001',
        userId: 'u2',
        userNm: 'Minho Lee',
        userProfiles: '',
        reviewText: {
          type: 'text',
          comment: '이 부분은 guard가 하나 더 필요해 보여요.',
        },
        createAt: '2026-02-03T10:05:00Z',
      },
      {
        id: 203,
        parentId: 202,
        mrInfoSeq: '1001',
        userId: 'u3',
        userNm: 'Jae Kim',
        userProfiles: '',
        reviewText: {
          type: 'text',
          comment: '수정 반영했습니다!',
        },
        createAt: '2026-02-03T10:40:00Z',
      },
    ],
  },
];

const inlineDiffContextByThreadId = {
  201: {
    oldCode: `const formatLabel = (user) => {
  return user.name;
};`,
    newCode: `const formatLabel = (user) => {
  return \`\${user.name} (\${user.email})\`;
};`,
  },
  202: {
    oldCode: `export const canManage = (role: string) => {
  if (role === 'admin') {
    return true;
  }
  return false;
};`,
    newCode: `export const canManage = (role: string) => {
  if (role === 'admin' || role === 'owner') {
    return true;
  }
  return false;
};`,
  },
};

const meta = {
  title: 'Common/Reviews/ThreadList',
  component: ReviewThreadList,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    threads,
    inlineDiffContextByThreadId,
    showLineInfo: true,
    containerWidth: 920,
    maxWidth: 800,
  },
  argTypes: {
    containerWidth: {
      control: { type: 'range', min: 320, max: 1400, step: 20 },
    },
    maxWidth: {
      control: { type: 'range', min: 320, max: 1200, step: 20 },
    },
  },
} as const;

export default meta;

export const Playground = (args: StoryArgs) => {
  const { containerWidth, maxWidth, ...listProps } = args;

  return (
    <Flex
      vertical
      style={{
        width: '100%',
        minHeight: '100vh',
        padding: 24,
        background: '#f5f5f7',
      }}
    >
      <div
        style={{
          width: containerWidth,
          maxWidth: '100%',
          margin: '0 auto',
        }}
      >
        <Card
          title={
            <Flex justify="space-between" align="center">
              <Typography.Text strong>Review Thread List</Typography.Text>
              <Typography.Text type="secondary">
                Container: {containerWidth}px · Max: {maxWidth}px
              </Typography.Text>
            </Flex>
          }
          style={{
            width: '100%',
            maxWidth,
            margin: '0 auto',
            borderRadius: 16,
          }}
          styles={{ body: { padding: 16 } }}
        >
          <ReviewThreadList {...listProps} />
        </Card>
      </div>
    </Flex>
  );
};
