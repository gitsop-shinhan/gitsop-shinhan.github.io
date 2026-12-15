'use client';

import type { AppIconName } from '@/components/common/icons';

export type GitIconVariant = 'root' | 'sub' | 'repository';

type GitIconColorToken = 'green2' | 'green6' | 'blue2' | 'blue6' | 'purple2' | 'purple6';

interface GitIconVariantMeta {
  iconName: AppIconName;
  bgColorToken: GitIconColorToken;
  iconColorToken: GitIconColorToken;
  iconSize: number;
}

interface GitIconVariantThemeColors {
  green2: string;
  green6: string;
  blue2: string;
  blue6: string;
  purple2: string;
  purple6: string;
}

export interface ResolvedGitIconVariantStyle {
  iconName: AppIconName;
  bgColor: string;
  iconColor: string;
  iconSize: number;
}

const GIT_ICON_VARIANT_META: Record<GitIconVariant, GitIconVariantMeta> = {
  root: {
    iconName: 'ShiIconGitArchive',
    bgColorToken: 'green2',
    iconColorToken: 'green6',
    iconSize: 24,
  },
  sub: {
    iconName: 'ShiIconGitArchive',
    bgColorToken: 'purple2',
    iconColorToken: 'purple6',
    iconSize: 24,
  },
  repository: {
    iconName: 'ShiIconGitRepository',
    bgColorToken: 'blue2',
    iconColorToken: 'blue6',
    iconSize: 24,
  },
};

export function resolveGitIconVariantStyle(
  variant: GitIconVariant,
  colors: GitIconVariantThemeColors,
): ResolvedGitIconVariantStyle {
  const meta = GIT_ICON_VARIANT_META[variant];

  return {
    iconName: meta.iconName,
    bgColor: colors[meta.bgColorToken],
    iconColor: colors[meta.iconColorToken],
    iconSize: meta.iconSize,
  };
}
