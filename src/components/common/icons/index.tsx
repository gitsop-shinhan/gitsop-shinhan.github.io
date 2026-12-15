'use client';

import { forwardRef } from 'react';
import { appIconRegistry, appIconNames } from './registry';
import type { AppIconName, AppIconProps } from './types';

export * from './registry';
export type { AppIconComponent, AppIconName, AppIconProps } from './types';
export { appIconNames, appIconRegistry };

export const resolveAppIcon = (name: string, fallback: AppIconName = 'QuestionCircleOutlined') => (
  appIconRegistry[name as AppIconName] ?? appIconRegistry[fallback]
);

interface AppIconByNameProps extends AppIconProps {
  name: AppIconName;
}

export const AppIcon = forwardRef<HTMLSpanElement, AppIconByNameProps>(function AppIcon(
  { name, ...props },
  ref,
) {
  const IconComponent = resolveAppIcon(name);

  return <IconComponent ref={ref} {...props} />;
});
