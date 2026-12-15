'use client';

import { sitePath } from '@/lib/utils/site-path';
import Image from 'next/image';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';

export default function RepositoryEmptyStateImage() {
  const { resolvedThemeMode } = useThemeOverride();
  const imageSrc = resolvedThemeMode === 'dark'
    ? sitePath('/assets/images/repository-empty-state-dark.svg')
    : sitePath('/assets/images/repository-empty-state.svg');

  return (
    <Image
      src={imageSrc}
      alt=""
      width={184}
      height={117}
    />
  );
}
