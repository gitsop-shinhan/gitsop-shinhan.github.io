'use client';

import Image from 'next/image';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';

export default function RepositoryEmptyStateImage() {
  const { resolvedThemeMode } = useThemeOverride();
  const imageSrc = resolvedThemeMode === 'dark'
    ? '/assets/images/repository-empty-state-dark.svg'
    : '/assets/images/repository-empty-state.svg';

  return (
    <Image
      src={imageSrc}
      alt=""
      width={184}
      height={117}
    />
  );
}
