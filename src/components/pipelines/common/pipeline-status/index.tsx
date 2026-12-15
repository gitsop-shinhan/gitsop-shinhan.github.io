'use client';

import { Tag, theme } from 'antd';
import type { CSSProperties, ReactNode, SVGProps } from 'react';
import { useTranslations } from 'next-intl';
import ShiIconCheckCircleFilledSvg from '@/assets/icons/hddn/ShiIconCheckCircleFilled.svg';
import ShiIconCloseCircleFilledSvg from '@/assets/icons/hddn/ShiIconCloseCircleFilled.svg';
import ShiIconPauseCircleFilledSvg from '@/assets/icons/hddn/ShiIconPauseCircleFilled.svg';
import ShiIconProgressCircleFilledSvg from '@/assets/icons/hddn/ShiIconProgressCircleFilled.svg';
import ShiIconSettingCircleFilledSvg from '@/assets/icons/hddn/ShiIconSettingCircleFilled.svg';
import ShiIconStopCircleFilledSvg from '@/assets/icons/hddn/ShiIconStopCircleFilled.svg';
import styles from './pipeline-status.module.css';
import {
  normalizePipelineStatus,
  pipelineStatusDefaultLabelMap,
  pipelineStatusI18nKeyMap,
  type PipelineDisplayStatus,
  type PipelineNormalizedStatus,
} from './types';

type ExtendedToken = ReturnType<typeof theme.useToken>['token'] & {
  borderRadius999?: number;
  controlHeightSM?: number;
  controlPaddingHorizontalSM?: number;
  paddingXXXS?: number;
  colorIcon?: string;
  shiColorNeutral5?: string;
  shiColorNeutral6?: string;
};

type StatusVisual = {
  accentColor: string;
  bgColor: string;
  borderColor: string;
  hoverBgColor: string;
  hoverBorderColor: string;
  textColor: string;
};

type StatusIconProps = SVGProps<SVGSVGElement> & {
  accentColor: string;
  contrastColor: string;
  secondaryColor: string;
};

const PassedIcon = (props: StatusIconProps) => {
  const { accentColor, contrastColor, secondaryColor, ...svgProps } = props;
  void accentColor;
  void contrastColor;
  void secondaryColor;
  return <ShiIconCheckCircleFilledSvg aria-hidden="true" {...svgProps} />;
};

const FailedIcon = (props: StatusIconProps) => {
  const { accentColor, contrastColor, secondaryColor, ...svgProps } = props;
  void accentColor;
  void contrastColor;
  void secondaryColor;
  return <ShiIconCloseCircleFilledSvg aria-hidden="true" {...svgProps} />;
};

const PendingIcon = (props: StatusIconProps) => {
  const { accentColor, contrastColor, secondaryColor, ...svgProps } = props;
  void accentColor;
  void contrastColor;
  void secondaryColor;
  return <ShiIconPauseCircleFilledSvg aria-hidden="true" {...svgProps} />;
};

const RunningIcon = (props: StatusIconProps) => {
  const { accentColor, contrastColor, secondaryColor, ...svgProps } = props;
  void accentColor;
  void contrastColor;
  void secondaryColor;
  return <ShiIconProgressCircleFilledSvg aria-hidden="true" {...svgProps} />;
};

const CanceledIcon = (props: StatusIconProps) => {
  const { accentColor, contrastColor, secondaryColor, ...svgProps } = props;
  void accentColor;
  void contrastColor;
  void secondaryColor;
  return <ShiIconStopCircleFilledSvg aria-hidden="true" {...svgProps} />;
};

const ManualIcon = (props: StatusIconProps) => {
  const { accentColor, contrastColor, secondaryColor, ...svgProps } = props;
  void accentColor;
  void contrastColor;
  void secondaryColor;
  return <ShiIconSettingCircleFilledSvg aria-hidden="true" {...svgProps} />;
};

const SkippedIcon = ({ accentColor, contrastColor, secondaryColor, ...props }: StatusIconProps) => {
  void accentColor;
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="7.25" fill={contrastColor} stroke={secondaryColor} strokeWidth="1.5" />
      <path
        d="M9.02078 6.17383L13.847 10.0001L9.02078 13.8263V11.1183H6.17383V8.88186H9.02078V6.17383Z"
        fill={secondaryColor}
      />
    </svg>
  );
};

const NoPipelineIcon = ({ accentColor, contrastColor, secondaryColor, ...props }: StatusIconProps) => {
  void accentColor;
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="7.25" fill={contrastColor} stroke={secondaryColor} strokeWidth="1.5" />
      <path d="M14 9H6V11H14V9Z" fill={secondaryColor} />
    </svg>
  );
};

const iconByStatus: Record<PipelineNormalizedStatus, (props: StatusIconProps) => ReactNode> = {
  success: PassedIcon,
  failed: FailedIcon,
  running: RunningIcon,
  pending: PendingIcon,
  canceled: CanceledIcon,
  manual: ManualIcon,
  skipped: SkippedIcon,
  no_pipeline: NoPipelineIcon,
};

const paletteVar = (name: string) => `var(${name})`;
const STATUS_LABEL_GAP_PX = 4;

const getStatusVisual = (token: ExtendedToken, status: PipelineNormalizedStatus): StatusVisual => {
  if (status === 'running') {
    return {
      accentColor: paletteVar('--ant-blue-6'),
      bgColor: paletteVar('--ant-blue-3'),
      borderColor: paletteVar('--ant-blue-6'),
      hoverBgColor: paletteVar('--ant-blue-3'),
      hoverBorderColor: paletteVar('--ant-blue-6'),
      textColor: paletteVar('--ant-blue-8'),
    };
  }

  if (status === 'success') {
    return {
      accentColor: paletteVar('--ant-green-6'),
      bgColor: paletteVar('--ant-green-3'),
      borderColor: paletteVar('--ant-green-6'),
      hoverBgColor: paletteVar('--ant-green-3'),
      hoverBorderColor: paletteVar('--ant-green-6'),
      textColor: paletteVar('--ant-green-9'),
    };
  }

  if (status === 'pending') {
    return {
      accentColor: paletteVar('--ant-gold-6'),
      bgColor: paletteVar('--ant-gold-3'),
      borderColor: paletteVar('--ant-gold-6'),
      hoverBgColor: paletteVar('--ant-gold-3'),
      hoverBorderColor: paletteVar('--ant-gold-6'),
      textColor: paletteVar('--ant-gold-9'),
    };
  }

  if (status === 'failed') {
    return {
      accentColor: paletteVar('--ant-red-6'),
      bgColor: paletteVar('--ant-red-3'),
      borderColor: paletteVar('--ant-red-6'),
      hoverBgColor: paletteVar('--ant-red-3'),
      hoverBorderColor: paletteVar('--ant-red-6'),
      textColor: paletteVar('--ant-red-9'),
    };
  }

  if (status === 'canceled') {
    return {
      accentColor: token.colorTextSecondary,
      bgColor: token.shiColorNeutral5 ?? token.colorBorder,
      borderColor: token.shiColorNeutral5 ?? token.colorBorder,
      hoverBgColor: token.shiColorNeutral5 ?? token.colorBorder,
      hoverBorderColor: token.shiColorNeutral5 ?? token.colorBorder,
      textColor: token.colorText,
    };
  }

  if (status === 'manual') {
    return {
      accentColor: token.colorTextSecondary,
      bgColor: token.shiColorNeutral6 ?? token.colorFill,
      borderColor: token.shiColorNeutral6 ?? token.colorFill,
      hoverBgColor: token.shiColorNeutral6 ?? token.colorFill,
      hoverBorderColor: token.shiColorNeutral6 ?? token.colorFill,
      textColor: token.colorText,
    };
  }

  return {
    accentColor: token.colorTextSecondary,
    bgColor: token.colorFill,
    borderColor: token.colorFill,
    hoverBgColor: token.colorFill,
    hoverBorderColor: token.colorFill,
    textColor: token.colorText,
  };
};

type PipelineStatusStyleVars = CSSProperties & {
  '--pipeline-status-accent'?: string;
  '--pipeline-status-bg'?: string;
  '--pipeline-status-border'?: string;
  '--pipeline-status-font-family'?: string;
  '--pipeline-status-font-size'?: string;
  '--pipeline-status-hover-bg'?: string;
  '--pipeline-status-hover-border'?: string;
  '--pipeline-status-height'?: string;
  '--pipeline-status-icon-size'?: string;
  '--pipeline-status-line-height'?: string;
  '--pipeline-status-padding-block'?: string;
  '--pipeline-status-padding-inline-end'?: string;
  '--pipeline-status-padding-inline-start'?: string;
  '--pipeline-status-radius'?: string;
  '--pipeline-status-secondary'?: string;
  '--pipeline-status-text'?: string;
  '--pipeline-status-contrast'?: string;
};

const buildStyleVars = (token: ExtendedToken, visual: StatusVisual): PipelineStatusStyleVars => {
  const paddingBlock = token.paddingXXXS ?? 2;
  const height = 24;
  const iconSize = 20;

  return {
    '--pipeline-status-accent': visual.accentColor,
    '--pipeline-status-bg': visual.bgColor,
    '--pipeline-status-border': visual.borderColor,
    '--pipeline-status-font-family': token.fontFamily,
    '--pipeline-status-font-size': `${token.fontSizeSM}px`,
    '--pipeline-status-hover-bg': visual.hoverBgColor,
    '--pipeline-status-hover-border': visual.hoverBorderColor,
    '--pipeline-status-height': `${height}px`,
    '--pipeline-status-icon-size': `${iconSize}px`,
    '--pipeline-status-line-height': `${Math.round(token.fontSizeSM * token.lineHeightSM)}px`,
    '--pipeline-status-padding-block': `${paddingBlock}px`,
    '--pipeline-status-padding-inline-end': `${token.controlPaddingHorizontalSM ?? 10}px`,
    '--pipeline-status-padding-inline-start': `${paddingBlock}px`,
    '--pipeline-status-radius': `${token.borderRadius999 ?? 999}px`,
    '--pipeline-status-secondary': token.colorTextSecondary,
    '--pipeline-status-text': visual.textColor,
    '--pipeline-status-contrast': token.colorTextLightSolid,
  };
};

const buildTagStyle = (token: ExtendedToken, visual: StatusVisual): PipelineStatusStyleVars => ({
  ...buildStyleVars(token, visual),
  alignItems: 'center',
  background: 'var(--pipeline-status-bg)',
  border: 'none',
  borderRadius: 'var(--pipeline-status-radius)',
  boxSizing: 'border-box',
  color: 'var(--pipeline-status-text)',
  display: 'inline-flex',
  fontFamily: 'var(--pipeline-status-font-family)',
  fontSize: 'var(--pipeline-status-font-size)',
  fontStyle: 'normal',
  fontWeight: 400,
  gap: `${STATUS_LABEL_GAP_PX}px`,
  height: 'var(--pipeline-status-height)',
  lineHeight: 'var(--pipeline-status-line-height)',
  marginInlineEnd: 0,
  paddingBlock: 'var(--pipeline-status-padding-block)',
  paddingInlineEnd: 'var(--pipeline-status-padding-inline-end)',
  paddingInlineStart: 'var(--pipeline-status-padding-inline-start)',
  verticalAlign: 'middle',
  whiteSpace: 'nowrap',
});

type StatusIconGlyphProps = {
  className?: string;
  status: PipelineNormalizedStatus;
  token: ExtendedToken;
  visual: StatusVisual;
};

function StatusIconGlyph({ className, status, token, visual }: StatusIconGlyphProps) {
  const Icon = iconByStatus[status];

  return (
    <Icon
      accentColor={visual.accentColor}
      contrastColor={token.colorTextLightSolid}
      secondaryColor={token.colorTextSecondary}
      className={className}
    />
  );
}

export interface PipelineStatusIconProps {
  status: PipelineDisplayStatus;
  title?: string;
  ariaLabel?: string;
  className?: string;
  hoverable?: boolean;
  forceHover?: boolean;
}

export function PipelineStatusIcon({
  status,
  title,
  ariaLabel,
  className,
  hoverable = true,
  forceHover = false,
}: PipelineStatusIconProps) {
  const { token } = theme.useToken();
  const normalized = normalizePipelineStatus(status);
  const extendedToken = token as ExtendedToken;
  const visual = getStatusVisual(extendedToken, normalized);
  const styleVars = buildStyleVars(extendedToken, visual);

  return (
    <span
      className={[
        styles.iconOnly,
        hoverable ? styles.iconInteractive : '',
        forceHover ? styles.iconHovered : '',
        className ?? '',
      ].filter(Boolean).join(' ')}
      style={styleVars}
      title={title}
      aria-label={ariaLabel}
    >
      <StatusIconGlyph
        status={normalized}
        token={extendedToken}
        visual={visual}
        className={styles.iconGlyph}
      />
    </span>
  );
}

export interface PipelineStatusTagProps {
  status: PipelineDisplayStatus;
  label?: string;
  showIcon?: boolean;
  iconOnly?: boolean;
  className?: string;
  hoverable?: boolean;
  forceHover?: boolean;
}

export function PipelineStatusTag({
  status,
  label,
  showIcon = true,
  iconOnly = false,
  className,
  hoverable = true,
  forceHover = false,
}: PipelineStatusTagProps) {
  const { token } = theme.useToken();
  const t = useTranslations('pipeline.common.status');
  const extendedToken = token as ExtendedToken;
  const normalized = normalizePipelineStatus(status);
  const text = label ?? t(pipelineStatusI18nKeyMap[status] ?? pipelineStatusDefaultLabelMap[status]);
  const visual = getStatusVisual(extendedToken, normalized);
  const tagStyle = buildTagStyle(extendedToken, visual);

  if (iconOnly) {
    return (
      <span
        className={[
          styles.iconOnly,
          hoverable ? styles.iconInteractive : '',
          forceHover ? styles.iconHovered : '',
          className ?? '',
        ].filter(Boolean).join(' ')}
        style={buildStyleVars(extendedToken, visual)}
        aria-label={text}
        title={text}
      >
        {showIcon ? (
          <StatusIconGlyph
            status={normalized}
            token={extendedToken}
            visual={visual}
            className={styles.iconGlyph}
          />
        ) : null}
      </span>
    );
  }

  return (
    <Tag
      variant="filled"
      icon={showIcon ? (
        <StatusIconGlyph
          status={normalized}
          token={extendedToken}
          visual={visual}
          className={styles.tagIcon}
        />
      ) : undefined}
      className={[
        styles.tagRoot,
        hoverable ? styles.tagInteractive : '',
        forceHover ? styles.tagHovered : '',
        className ?? '',
      ].filter(Boolean).join(' ')}
      style={tagStyle}
    >
      <span className={styles.tagLabel}>{text}</span>
    </Tag>
  );
}

export {
  normalizePipelineStatus,
  pipelineStatusDefaultLabelMap,
};

export type {
  PipelineDisplayStatus,
  PipelineNormalizedStatus,
} from './types';

export { pipelineStatusI18nKeyMap } from './types';
