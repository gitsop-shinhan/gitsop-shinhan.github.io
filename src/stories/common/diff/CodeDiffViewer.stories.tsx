import type { ComponentProps } from 'react';
import { Card, Flex, Typography } from 'antd';
import CodeDiffViewer from '../../../components/common/diff/code-diff-viewer';

type LanguagePreset = 'java' | 'typescript' | 'html' | 'sql' | 'text';

type StoryArgs = Omit<ComponentProps<typeof CodeDiffViewer>, 'codeA' | 'codeB' | 'filename'> & {
  containerWidth: number;
  maxWidth: number;
  languagePreset: LanguagePreset;
};

const languageSamples: Record<
  LanguagePreset,
  { filename: string; codeA: string; codeB: string }
> = {
  java: {
    filename: 'UserService.java',
    codeA: `public class UserService {
  public String displayName(User user) {
    return user.getName();
  }
}`,
    codeB: `public class UserService {
  public String displayName(User user) {
    return user.getName().trim();
  }

  public boolean canManage(User user) {
    return user.getRole() == Role.ADMIN;
  }
}`,
  },
  typescript: {
    filename: 'user.ts',
    codeA: `type User = {
  id: string;
  name: string;
  email: string;
};

export const getDisplayName = (user: User) => {
  return user.name;
};`,
    codeB: `type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
};

export const getDisplayName = (user: User) => user.name;

export const canManage = (user: User) => user.role === 'admin';`,
  },
  html: {
    filename: 'index.html',
    codeA: `<section class="card">
  <h2>Welcome</h2>
  <p>Review updates here.</p>
</section>`,
    codeB: `<section class="card card--primary">
  <h2>Welcome</h2>
  <p>Review updates here.</p>
  <button class="btn">Start</button>
</section>`,
  },
  sql: {
    filename: 'query.sql',
    codeA: `SELECT id, name, email
FROM users
WHERE status = 'active'
ORDER BY created_at DESC;`,
    codeB: `SELECT id, name, email, role
FROM users
WHERE status = 'active'
ORDER BY last_login DESC;`,
  },
  text: {
    filename: 'notes',
    codeA: `Release checklist:
- Update migrations
- Run tests
- Notify QA`,
    codeB: `Release checklist:
- Update migrations
- Run tests
- Notify QA
- Post deploy smoke check`,
  },
};

const meta = {
  title: 'Common/Diff/CodeDiffViewer',
  component: CodeDiffViewer,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    viewType: 'split',
    languagePreset: 'typescript',
    containerWidth: 920,
    maxWidth: 800,
  },
  argTypes: {
    codeA: { table: { disable: true } },
    codeB: { table: { disable: true } },
    filename: { table: { disable: true } },
    languagePreset: {
      control: { type: 'select' },
      options: ['java', 'typescript', 'html', 'sql', 'text'],
    },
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
  const { containerWidth, maxWidth, languagePreset, ...viewerProps } = args;
  const sample = languageSamples[languagePreset];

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
              <Typography.Text strong>Diff Viewer Preview</Typography.Text>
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
          <CodeDiffViewer
            {...viewerProps}
            codeA={sample.codeA}
            codeB={sample.codeB}
            filename={sample.filename}
          />
        </Card>
      </div>
    </Flex>
  );
};
