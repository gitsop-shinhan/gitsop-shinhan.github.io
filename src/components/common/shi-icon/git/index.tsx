'use client';

import type { ReactNode } from 'react';
import { theme } from 'antd';
import { AppIcon, type AppIconName } from '@/components/common/icons';
import { resolveGitIconVariantStyle, type GitIconVariant } from './variants';

interface ShiIconGitBaseProps {
  /** 원형 전체 크기 (default: 48) */
  size?: number;
  /** 내부 아이콘 크기 (default: variant별 기본값 또는 24) */
  iconSize?: number;
  /** 공용 아이콘 컴포넌트 */
  icon?: ReactNode;
  /** 공용 아이콘 이름 */
  iconName?: AppIconName;
}

interface ShiIconGitLegacyProps extends ShiIconGitBaseProps {
  variant?: never;
  /** 레거시 SVG 파일 경로 fallback */
  src?: string;
  /** 벡터(아이콘) 색상 */
  iconColor: string;
  /** 원형 배경색 */
  bgColor: string;
}

interface ShiIconGitVariantProps extends ShiIconGitBaseProps {
  variant: GitIconVariant;
  src?: string;
  iconColor?: string;
  bgColor?: string;
}

export type ShiIconGitProps = ShiIconGitLegacyProps | ShiIconGitVariantProps;

export default function ShiIcon_Git({
  variant,
  src,
  icon,
  iconName,
  iconColor,
  bgColor,
  size = 48,
  iconSize,
}: ShiIconGitProps) {
  const { token } = theme.useToken();
  const variantStyle = variant ? resolveGitIconVariantStyle(variant, token) : null;
  const resolvedSrc = src;
  const resolvedIconName = variantStyle?.iconName ?? iconName;
  const resolvedIconColor = variantStyle?.iconColor ?? iconColor;
  const resolvedBgColor = variantStyle?.bgColor ?? bgColor;
  const resolvedIconSize = iconSize ?? variantStyle?.iconSize ?? 24;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: resolvedBgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {icon ? (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: resolvedIconSize,
            lineHeight: 0,
            color: resolvedIconColor,
          }}
        >
          {icon}
        </span>
      ) : resolvedIconName ? (
        <AppIcon
          name={resolvedIconName}
          style={{
            fontSize: resolvedIconSize,
            lineHeight: 0,
            color: resolvedIconColor,
          }}
        />
      ) : resolvedSrc ? (
        <div
          style={{
            width: resolvedIconSize,
            height: resolvedIconSize,
            backgroundColor: resolvedIconColor,
            maskImage: `url(${resolvedSrc})`,
            maskSize: 'contain',
            maskRepeat: 'no-repeat',
            maskPosition: 'center',
            WebkitMaskImage: `url(${resolvedSrc})`,
            WebkitMaskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
          }}
        />
      ) : null}
    </div>
  );
}
