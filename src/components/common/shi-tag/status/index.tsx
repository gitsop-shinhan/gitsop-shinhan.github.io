'use client';

import { Tag, theme } from 'antd';
import type { ReactNode } from 'react';
import type { StatusTagTone } from '@/lib/types/status-tag';

export interface CommonStatusTagProps {
  label: ReactNode;
  tone: StatusTagTone;
  bordered?: boolean;
  className?: string;
}

type ExtendedToken = ReturnType<typeof theme.useToken>['token'] & {
  green2?: string;
  green5?: string;
  green8?: string;
  gold2?: string;
  gold5?: string;
  gold8?: string;
  red2?: string;
  red4?: string;
  red8?: string;
};

const resolveToneStyles = (tone: StatusTagTone, token: ExtendedToken) => {
  switch (tone) {
    case 'success':
      return {
        backgroundColor: token.green2 ?? token.colorSuccessBg,
        borderColor: token.green5 ?? token.colorSuccessBorder,
        color: token.green8 ?? token.colorSuccessText,
      };
    case 'warning':
      return {
        backgroundColor: token.gold2 ?? token.colorWarningBg,
        borderColor: token.gold5 ?? token.colorWarningBorder,
        color: token.gold8 ?? token.colorWarningText,
      };
    case 'error':
      return {
        backgroundColor: token.red2 ?? token.colorErrorBg,
        borderColor: token.red4 ?? token.colorErrorBorder,
        color: token.red8 ?? token.colorErrorText,
      };
    case 'info':
      return {
        backgroundColor: token.colorPrimaryBg,
        borderColor: token.colorPrimaryBorder,
        color: token.colorPrimaryText,
      };
    case 'neutral':
    default:
      return {
        backgroundColor: token.colorBgLayout,
        borderColor: token.colorBorder,
        color: token.colorTextSecondary,
      };
  }
};

export default function CommonStatusTag({
  label,
  tone,
  bordered = true,
  className,
}: CommonStatusTagProps) {
  const { token: rawToken } = theme.useToken();
  const token = rawToken as ExtendedToken;
  const toneStyles = resolveToneStyles(tone, token);
  const variant = bordered ? 'outlined' : 'filled';

  return (
    <Tag
      variant={variant}
      className={className}
      style={{
        marginInlineEnd: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 999,
        padding: '2px 8px',
        fontSize: 12,
        fontWeight: 400,
        lineHeight: '20px',
        whiteSpace: 'nowrap',
        backgroundColor: toneStyles.backgroundColor,
        color: toneStyles.color,
        borderColor: bordered ? toneStyles.borderColor : undefined,
      }}
    >
      {label}
    </Tag>
  );
}

export type { StatusTagTone };
