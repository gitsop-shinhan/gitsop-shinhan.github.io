'use client';

import { useMemo } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Button, theme } from 'antd';
import type { ButtonProps } from 'antd';
import { LeftOutlined } from '@/components/common/icons';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import styles from './index.module.css';

type ExtendedAliasToken = ReturnType<typeof theme.useToken>['token'] & {
  colorBorderSecondary?: string;
  controlItemBgActive?: string;
  controlItemBgHover?: string;
  lineWidthFocus?: number;
  opacityLoading?: number;
};

type BackButtonComponentTokens = {
  defaultActiveBg?: string;
  defaultBg?: string;
  defaultBorderColor?: string;
  defaultColor?: string;
  defaultHoverBg?: string;
};

type BackButtonCssVars = CSSProperties & Record<
  | '--back-button-bg'
  | '--back-button-bg-active'
  | '--back-button-bg-hover'
  | '--back-button-border-color'
  | '--back-button-color'
  | '--back-button-color-disabled'
  | '--back-button-disabled-opacity'
  | '--back-button-focus-color'
  | '--back-button-focus-width'
  | '--back-button-font-size'
  | '--back-button-gap'
  | '--back-button-height'
  | '--back-button-icon-size'
  | '--back-button-radius',
  string
>;

export type BackButtonProps = Omit<
  ButtonProps,
  'aria-label' | 'children' | 'icon' | 'shape' | 'type'
> & {
  ariaLabel: string;
  icon?: ReactNode;
};

const joinClassName = (...classNames: Array<string | undefined>) =>
  classNames.filter(Boolean).join(' ');

export default function BackButton({
  ariaLabel,
  className,
  icon = <LeftOutlined />,
  style,
  title,
  ...buttonProps
}: BackButtonProps) {
  const { token } = theme.useToken();
  const { resolvedThemeMode } = useThemeOverride();
  const extendedToken = token as ExtendedAliasToken;
  const buttonComponentTokens: BackButtonComponentTokens = resolvedThemeMode === 'dark'
    ? darkFigmaTokens.components.Button
    : lightFigmaTokens.components.Button;

  const styleVars = useMemo<BackButtonCssVars>(() => ({
    '--back-button-bg': buttonComponentTokens.defaultBg ?? token.colorBgContainer,
    '--back-button-bg-active':
      buttonComponentTokens.defaultActiveBg
      ?? extendedToken.controlItemBgActive
      ?? token.colorFillSecondary,
    '--back-button-bg-hover':
      buttonComponentTokens.defaultHoverBg
      ?? extendedToken.controlItemBgHover
      ?? token.colorFillAlter,
    '--back-button-border-color':
      buttonComponentTokens.defaultBorderColor
      ?? extendedToken.colorBorderSecondary
      ?? token.colorBorder,
    '--back-button-color': buttonComponentTokens.defaultColor ?? token.colorText,
    '--back-button-color-disabled': token.colorTextDisabled,
    '--back-button-disabled-opacity': `${extendedToken.opacityLoading ?? 0.65}`,
    '--back-button-focus-color': token.colorPrimaryBorder,
    '--back-button-focus-width': `${extendedToken.lineWidthFocus ?? 2}px`,
    '--back-button-font-size': `${token.fontSize}px`,
    '--back-button-gap': `${token.marginXS}px`,
    '--back-button-height': `${token.controlHeight}px`,
    '--back-button-icon-size': `${token.fontSize}px`,
    '--back-button-radius': '999px',
  }), [buttonComponentTokens, extendedToken, token]);

  return (
    <Button
      {...buttonProps}
      aria-label={ariaLabel}
      className={joinClassName(styles.root, className)}
      icon={icon}
      shape='circle'
      style={{
        width: token.controlHeight,
        height: token.controlHeight,
        minWidth: token.controlHeight,
        paddingInline: 0,
        borderRadius: 999,
        borderColor:
          buttonComponentTokens.defaultBorderColor
          ?? extendedToken.colorBorderSecondary
          ?? token.colorBorder,
        background: buttonComponentTokens.defaultBg ?? token.colorBgContainer,
        color: buttonComponentTokens.defaultColor ?? token.colorText,
        boxShadow: 'none',
        fontSize: token.fontSize,
        ...styleVars,
        ...style,
      }}
      title={title ?? ariaLabel}
      type='default'
    />
  );
}
