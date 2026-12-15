'use client';

import { theme } from 'antd';
import { StarFilled, StarOutlined } from '@/components/common/icons';

export interface ShiListElementStarProps {
  active?: boolean;
  className?: string;
  size?: number;
  inactiveColor?: string;
  activeColor?: string;
}

export default function ShiListElementStar({
  active = false,
  className,
  size = 16,
  inactiveColor,
  activeColor,
}: ShiListElementStarProps) {
  const { token } = theme.useToken();
  const resolvedInactiveColor = inactiveColor ?? token.colorTextPlaceholder;
  const resolvedActiveColor = activeColor ?? token.colorPrimary;

  return active ? (
    <StarFilled
      className={className}
      style={{ fontSize: size, color: resolvedActiveColor }}
    />
  ) : (
    <StarOutlined
      className={className}
      style={{ fontSize: size, color: resolvedInactiveColor }}
    />
  );
}
