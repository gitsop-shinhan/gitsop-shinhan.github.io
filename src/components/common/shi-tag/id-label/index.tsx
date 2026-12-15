'use client';

import type { CSSProperties } from 'react';
import { theme } from 'antd';
import styles from './index.module.css';

export type ShiTagIdLabelKind = 'git' | 'pms';
export type ShiTagIdLabelMode = 'gitPms' | 'mr';

export interface ShiTagIdLabelProps {
  kind: ShiTagIdLabelKind;
  value: string | number;
  className?: string;
  maxWidth?: number | string;
  mode?: ShiTagIdLabelMode;
  onClick?: () => void;
  ariaLabel?: string;
  showLabel?: boolean;
}

type ShiTagIdLabelStyleVars = CSSProperties & {
  '--shi-tag-id-bg'?: string;
  '--shi-tag-id-border-color'?: string;
  '--shi-tag-id-border-width'?: string;
  '--shi-tag-id-radius'?: string;
  '--shi-tag-id-padding-block'?: string;
  '--shi-tag-id-padding-inline'?: string;
  '--shi-tag-id-gap'?: string;
  '--shi-tag-id-height'?: string;
  '--shi-tag-id-max-width'?: string;
  '--shi-tag-id-font-size'?: string;
  '--shi-tag-id-line-height'?: string;
  '--shi-tag-id-label-color'?: string;
  '--shi-tag-id-value-color'?: string;
  '--shi-tag-id-value-weight'?: string;
};

const labelMap: Record<ShiTagIdLabelKind, string> = {
  git: 'Git ID:',
  pms: 'PMS ID:',
};

const resolveMaxWidth = (value?: number | string) => {
  if (typeof value === 'number') {
    return `${value}px`;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }

  return '202px';
};

export default function ShiTagIdLabel({
  kind,
  value,
  className,
  maxWidth,
  mode = 'gitPms',
  onClick,
  ariaLabel,
  showLabel = true,
}: ShiTagIdLabelProps) {
  const { token } = theme.useToken();
  const isMrMode = mode === 'mr';
  const safeValue = String(value).trim() || '-';
  const label = showLabel ? labelMap[kind] : '';
  const rootClassName = [styles.tag, className ?? ''].filter(Boolean).join(' ');
  const buttonClassName = [styles.tagButton, className ?? ''].filter(Boolean).join(' ');
  const valueFontWeight = Math.max(token.fontWeightStrong - 100, 500);
  const styleVars: ShiTagIdLabelStyleVars = {
    '--shi-tag-id-bg': isMrMode ? token.colorFill : token.colorFillTertiary ?? token.colorBgContainer,
    '--shi-tag-id-border-color': token.colorBorder,
    '--shi-tag-id-border-width': `${token.lineWidth}px`,
    '--shi-tag-id-radius': `${token.borderRadius}px`,
    '--shi-tag-id-padding-block': `${token.paddingXXS}px`,
    '--shi-tag-id-padding-inline': '6px',
    '--shi-tag-id-gap': '4px',
    '--shi-tag-id-height': '24px',
    '--shi-tag-id-max-width': resolveMaxWidth(maxWidth),
    '--shi-tag-id-font-size': `${token.fontSizeSM}px`,
    '--shi-tag-id-line-height': '16px',
    '--shi-tag-id-label-color': token.colorTextTertiary ?? token.colorTextSecondary,
    '--shi-tag-id-value-color': token.colorTextSecondary,
    '--shi-tag-id-value-weight': `${valueFontWeight}`,
  };

  const content = (
    <span className={rootClassName} style={styleVars}>
      {label ? <span className={styles.label}>{label}</span> : null}
      <span className={styles.value} title={safeValue}>
        {safeValue}
      </span>
    </span>
  );

  return onClick ? (
    <button
      type='button'
      className={buttonClassName}
      aria-label={ariaLabel ?? safeValue}
      onClick={onClick}
    >
      {content}
    </button>
  ) : content;
}
