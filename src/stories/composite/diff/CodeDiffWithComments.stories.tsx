import type { ComponentProps } from 'react';
import { Card, Flex, Typography } from 'antd';
import CodeDiffWithComments from '../../../components/composite/diff/code-diff-with-comments';
import type { ReviewItem } from '@/types/review';

type StoryArgs = Omit<
  ComponentProps<typeof CodeDiffWithComments>,
  | 'codeA'
  | 'codeB'
  | 'filename'
  | 'reviews'
  | 'mrInfoSeq'
  | 'filePath'
  | 'diffRefs'
  | 'currentUser'
> & {
  containerWidth: number;
  maxWidth: number;
};

const codeA = `type User = {
  id: string;
  name: string;
};

export const getDisplayName = (user: User) => {
  return user.name;
};`;

const codeB = `type User = {
  id: string;
  name: string;
  role: 'admin' | 'member';
};

export const getDisplayName = (user: User) => user.name;

export const canManage = (user: User) => user.role === 'admin';`;

const reviews: ReviewItem[] = [
  {
    id: 101,
    parentId: 0,
    mrInfoSeq: '1001',
    userId: 'u1',
    userNm: 'Yuna Park',
    userProfiles: '',
    reviewText: {
      type: 'text',
      comment: '역할이 추가됐으니 관련 권한 처리도 같이 확인해주세요.',
      position: {
        positionType: 'text',
        baseSha: 'base-sha',
        startSha: 'start-sha',
        headSha: 'head-sha',
        oldPath: 'src/user.ts',
        newPath: 'src/user.ts',
        newLine: 4,
      },
    },
    status: 'open',
    createAt: '2026-02-03T10:12:00Z',
  },
  {
    id: 102,
    parentId: 0,
    mrInfoSeq: '1001',
    userId: 'u2',
    userNm: 'Minho Lee',
    userProfiles: '',
    reviewText: {
      type: 'text',
      comment: '관리자 판별 기준을 별도 함수로 빼면 테스트가 쉬울 것 같아요.',
      position: {
        positionType: 'text',
        baseSha: 'base-sha',
        startSha: 'start-sha',
        headSha: 'head-sha',
        oldPath: 'src/user.ts',
        newPath: 'src/user.ts',
        newLine: 9,
      },
    },
    status: 'open',
    createAt: '2026-02-03T11:08:00Z',
  },
  {
    id: 104,
    parentId: 0,
    mrInfoSeq: '1001',
    userId: 'u4',
    userNm: 'Sora Choi',
    userProfiles: '',
    reviewText: {
      type: 'text',
      comment: '기존 함수 선언부에 주석이나 설명이 있으면 좋겠어요.',
      position: {
        positionType: 'text',
        baseSha: 'base-sha',
        startSha: 'start-sha',
        headSha: 'head-sha',
        oldPath: 'src/user.ts',
        newPath: 'src/user.ts',
        oldLine: 6,
      },
    },
    status: 'open',
    createAt: '2026-02-03T11:20:00Z',
  },
  {
    id: 103,
    parentId: 102,
    mrInfoSeq: '1001',
    userId: 'u3',
    userNm: 'Jae Kim',
    userProfiles: '',
    reviewText: {
      type: 'text',
      comment: '동의해요. util로 빼두면 재사용도 가능할 듯합니다.',
    },
    status: 'open',
    createAt: '2026-02-03T11:18:00Z',
  },
];

const diffRefs = {
  baseSha: 'base-sha',
  startSha: 'start-sha',
  headSha: 'head-sha',
};

const meta = {
  title: 'Composite/Diff/CodeDiffWithComments',
  component: CodeDiffWithComments,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    viewType: 'split',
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
  const { containerWidth, maxWidth, ...viewerProps } = args;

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
              <Typography.Text strong>Diff Viewer + Comments</Typography.Text>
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
          <CodeDiffWithComments
            {...viewerProps}
            codeA={codeA}
            codeB={codeB}
            filename="user.ts"
            reviews={reviews}
            mrInfoSeq="1001"
            filePath="src/user.ts"
            diffRefs={diffRefs}
            currentUser={{ id: 'me', name: 'You' }}
          />
        </Card>
      </div>
    </Flex>
  );
};
