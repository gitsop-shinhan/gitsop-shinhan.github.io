'use client';

import { theme } from 'antd';
import type { CSSProperties } from 'react';
import styles from './index.module.css';

export type ShiTagBasicStatusTone =
  | 'blue'
  | 'yellow'
  | 'red'
  | 'green'
  | 'neutral'
  | 'darkneutral';

export interface ShiTagBasicStatusProps {
  value: string;
  tone?: ShiTagBasicStatusTone;
  className?: string;
}

type ShiTagBasicStatusStyleVars = CSSProperties & {
  '--shi-tag-basic-bg'?: string;
  '--shi-tag-basic-color'?: string;
  '--shi-tag-basic-radius'?: string;
  '--shi-tag-basic-padding-block'?: string;
  '--shi-tag-basic-padding-inline'?: string;
  '--shi-tag-basic-font-size'?: string;
  '--shi-tag-basic-font-weight'?: string;
  '--shi-tag-basic-line-height'?: string;
};

type ExtendedToken = ReturnType<typeof theme.useToken>['token'] & {
  borderRadius999?: number;
  shiColorNeutral12?: string;
  shiColorNeutral3?: string;
  shiColorNeutral5?: string;
};

const resolveTokenColor = (
  token: ExtendedToken,
  key: 'shiColorNeutral12' | 'shiColorNeutral3' | 'shiColorNeutral5',
  fallback: string,
) => {
  const value = token[key];
  return typeof value === 'string' ? value : fallback;
};

const resolveToneStyles = (
  tone: ShiTagBasicStatusTone,
  token: ExtendedToken,
) => {
  const neutralText = resolveTokenColor(token, 'shiColorNeutral12', token.colorTextSecondary);

  switch (tone) {
    case 'yellow':
      return {
        backgroundColor: token.colorWarningBg,
        color: token.colorWarningText,
      };
    case 'red':
      return {
        backgroundColor: token.colorErrorBg,
        color: token.colorErrorText,
      };
    case 'green':
      return {
        backgroundColor: token.colorSuccessBg,
        color: token.colorSuccessText,
      };
    case 'neutral':
      return {
        backgroundColor: resolveTokenColor(token, 'shiColorNeutral3', token.colorFillSecondary),
        color: neutralText,
      };
    case 'darkneutral':
      return {
        backgroundColor: resolveTokenColor(token, 'shiColorNeutral5', token.colorFill),
        color: neutralText,
      };
    case 'blue':
    default:
      return {
        backgroundColor: token.colorPrimaryBg,
        color: token.colorPrimaryText,
      };
  }
};

export default function ShiTagBasicStatus({
  value,
  tone = 'blue',
  className,
}: ShiTagBasicStatusProps) {
  const { token: rawToken } = theme.useToken();
  const token = rawToken as ExtendedToken;
  const safeValue = value.trim().length > 0 ? value : '-';
  const toneStyles = resolveToneStyles(tone, token);

  // GlobalToken exposes only the strong weight, so derive a medium weight one step below it.
  const mediumFontWeight = Math.max(token.fontWeightStrong - 100, 500);
  const styleVars: ShiTagBasicStatusStyleVars = {
    '--shi-tag-basic-bg': toneStyles.backgroundColor,
    '--shi-tag-basic-color': toneStyles.color,
    '--shi-tag-basic-radius': `${token.borderRadius999 ?? 999}px`,
    '--shi-tag-basic-padding-block': `${token.paddingXXS}px`,
    '--shi-tag-basic-padding-inline': `${token.paddingXS}px`,
    '--shi-tag-basic-font-size': `${token.fontSizeSM}px`,
    '--shi-tag-basic-font-weight': `${mediumFontWeight}`,
    '--shi-tag-basic-line-height': `${token.controlHeightXS}px`,
  };

  return (
    <span className={[styles.tag, className ?? ''].filter(Boolean).join(' ')} style={styleVars}>
      <span className={styles.value} title={safeValue}>
        {safeValue}
      </span>
    </span>
  );
}
