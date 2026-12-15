import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import MarkdownEditor from '@/components/common/markdown-editor';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { markdownEditorScenarios } from '../scenarios/markdownEditor.scenarios';

type StoryArgs = ComponentProps<typeof MarkdownEditor> & {
  themeMode?: 'light' | 'dark';
};

function MarkdownEditorThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
  const { setThemeMode } = useThemeOverride();

  useEffect(() => {
    const previousThemeMode = localStorage.getItem('gitsop-theme-mode-v1');
    const previousDatasetTheme = document.documentElement.dataset.theme;

    localStorage.setItem('gitsop-theme-mode-v1', themeMode);
    setThemeMode(themeMode);
    document.documentElement.dataset.theme = themeMode;

    return () => {
      if (previousThemeMode === null) {
        localStorage.removeItem('gitsop-theme-mode-v1');
      } else {
        localStorage.setItem('gitsop-theme-mode-v1', previousThemeMode);
      }

      if (previousDatasetTheme === undefined) {
        delete document.documentElement.dataset.theme;
      } else {
        document.documentElement.dataset.theme = previousDatasetTheme;
      }
    };
  }, [setThemeMode, themeMode]);

  return null;
}

function MarkdownEditorStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <ThemeOverrideProvider>
      <MarkdownEditorThemeSync themeMode={themeMode} />
      <div
        style={{
          minHeight: '100vh',
          padding: 24,
          background: 'var(--color-bg-page)',
        }}
      >
        <MarkdownEditor {...args} />
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Common/MarkdownEditor',
  component: MarkdownEditorStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    showMarkdownOutput: true,
    markdownOutputLabel: 'Live Markdown',
  },
} satisfies Meta<typeof MarkdownEditorStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...markdownEditorScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...markdownEditorScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const EmptyResult: Story = {
  args: {
    ...markdownEditorScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const EmptyResultDark: Story = {
  args: {
    ...markdownEditorScenarios.emptyResult,
    themeMode: 'dark',
  },
};

export const Error: Story = {
  args: {
    ...markdownEditorScenarios.error,
    themeMode: 'light',
  },
};

export const ErrorDark: Story = {
  args: {
    ...markdownEditorScenarios.error,
    themeMode: 'dark',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...markdownEditorScenarios.slowNetwork,
    themeMode: 'light',
  },
};

export const SlowNetworkDark: Story = {
  args: {
    ...markdownEditorScenarios.slowNetwork,
    themeMode: 'dark',
  },
};
