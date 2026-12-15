import type { ComponentProps } from 'react';
import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Flex } from 'antd';
import HeaderQuickLinks from '@/components/layout/app-header/header-quick-links';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { headerQuickLinksScenarios } from '../scenarios/headerQuickLinks.scenarios';

type HeaderQuickLinksStoryArgs = ComponentProps<typeof HeaderQuickLinks> & {
  themeMode?: 'light' | 'dark';
};

function HeaderQuickLinksThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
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

const meta = {
  title: 'Layout/Header/QuickLinks',
  component: HeaderQuickLinks,
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ themeMode = 'light', ...args }: HeaderQuickLinksStoryArgs) => (
    <ThemeOverrideProvider>
      <HeaderQuickLinksThemeSync themeMode={themeMode} />
      <Flex
        align="center"
        justify="center"
        style={{
          minHeight: '100vh',
          background: 'var(--color-bg-page)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            width: 520,
            height: 64,
            padding: '0 48px',
            borderRadius: 16,
            background: 'var(--color-bg-header)',
            boxShadow: 'var(--shadow-dropdown)',
            boxSizing: 'border-box',
          }}
        >
          <HeaderQuickLinks {...args} />
        </div>
      </Flex>
    </ThemeOverrideProvider>
  ),
} satisfies Meta<HeaderQuickLinksStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...headerQuickLinksScenarios.happyPath,
    themeMode: 'light',
  },
};

export const EmptyResult: Story = {
  args: {
    ...headerQuickLinksScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  args: {
    ...headerQuickLinksScenarios.error,
    themeMode: 'light',
  },
};

export const MissingPrd: Story = {
  args: {
    ...headerQuickLinksScenarios.missingPrd,
    themeMode: 'light',
  },
};

export const MissingDev: Story = {
  args: {
    ...headerQuickLinksScenarios.missingDev,
    themeMode: 'light',
  },
};

export const AvatarFallback: Story = {
  args: {
    ...headerQuickLinksScenarios.avatarFallback,
    themeMode: 'light',
  },
};

export const DarkMode: Story = {
  args: {
    ...headerQuickLinksScenarios.happyPath,
    themeMode: 'dark',
  },
};
