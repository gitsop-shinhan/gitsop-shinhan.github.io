'use client';

import type { CSSProperties } from 'react';
import { Avatar, theme } from 'antd';
import { resolveAvatarLabel } from '@/lib/utils/profile-avatar-label';

type ProfileAvatarProps = {
  name?: string | null;
  avatarSrc?: string;
  fallbackLabel?: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
};

export default function ProfileAvatar({
  name,
  avatarSrc,
  fallbackLabel,
  size = 32,
  className,
  style,
}: ProfileAvatarProps) {
  const { token } = theme.useToken();

  return (
    <Avatar
      size={size}
      src={avatarSrc}
      className={className}
      style={{
        backgroundColor: token.colorTextQuaternary,
        fontFamily: 'var(--font-family)',
        fontWeight: 400,
        fontSize: token.fontSizeSM,
        color: token.colorTextLightSolid,
        flexShrink: 0,
        ...style,
      }}
    >
      {fallbackLabel || resolveAvatarLabel({ userNm: name })}
    </Avatar>
  );
}
