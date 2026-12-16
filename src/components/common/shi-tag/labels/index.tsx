'use client';

import {
  BranchesOutlined,
  PullRequestOutlined,
  RightOutlined,
  ShiIconGitCommitLine,
  TagOutlined,
} from '@/components/common/icons';
import type { CSSProperties, ReactNode } from 'react';
import { theme } from 'antd';
import styles from './index.module.css';

export type ShiTagLabelType = 'branch' | 'commit' | 'tag' | 'branch_single' | 'mr' | 'pipeline' | 'projectid';

export interface ShiTagLabelProps {
  type: ShiTagLabelType;
  value: string;
  showIcon?: boolean;
  icon?: ReactNode;
  className?: string;
  maxWidth?: number | string;
  onClick?: () => void;
}

export interface ShiTagBranchPairProps {
  sourceBranch: string;
  targetBranch: string;
  className?: string;
  sourceMaxWidth?: number | string;
  targetMaxWidth?: number | string;
  onSourceClick?: () => void;
  onTargetClick?: () => void;
}

export type ShiTag_LabelsProps = ShiTagBranchPairProps;

type ShiTagLabelStyleVars = CSSProperties & {
  '--shi-tag-bg'?: string;
  '--shi-tag-color'?: string;
  '--shi-tag-icon-color'?: string;
  '--shi-tag-pair-arrow-color'?: string;
  '--shi-tag-radius'?: string;
  '--shi-tag-padding-block'?: string;
  '--shi-tag-padding-inline'?: string;
  '--shi-tag-font-size'?: string;
  '--shi-tag-line-height'?: string;
  '--shi-tag-icon-size'?: string;
};

const resolveMaxWidth = (value?: number | string): CSSProperties | undefined => {
  if (typeof value === 'number') {
    return { maxWidth: `${value}px` };
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    return { maxWidth: value };
  }

  return undefined;
};

const PROJECT_ID_PREFIX = 'Git Project ID:';

const parseProjectIdLabel = (value: string) => {
  const normalizedValue = value.trim();
  const matcher = normalizedValue.match(/^(.*?:)\s*(.+)$/);

  if (matcher) {
    return {
      prefix: matcher[1],
      id: matcher[2],
    };
  }

  return {
    prefix: PROJECT_ID_PREFIX,
    id: normalizedValue || '-',
  };
};

const renderLabelIcon = (type: ShiTagLabelType) => {
  if (type === 'commit') {
    return <ShiIconGitCommitLine className={styles.icon} aria-hidden />;
  }

  if (type === 'tag') {
    return <TagOutlined className={styles.icon} aria-hidden />;
  }

  if (type === 'branch_single') {
    return <BranchesOutlined className={styles.icon} aria-hidden />;
  }

  if (type === 'mr') {
    return <PullRequestOutlined className={styles.icon} aria-hidden />;
  }

  if (type === 'pipeline') {
    return null;
  }

  if (type === 'projectid') {
    return null;
  }

  return null;
};

export function ShiTagLabel({
  type,
  value,
  showIcon = true,
  icon,
  className,
  maxWidth,
  onClick,
}: ShiTagLabelProps) {
  const { token } = theme.useToken();
  const extendedToken = token as typeof token & {
    blue2?: string;
    blue6?: string;
  };
  const safeValue = value && value.trim().length > 0 ? value : '-';
  const clickable = typeof onClick === 'function';
  const branchPairTone = type === 'branch';
  const neutralTone = type === 'commit'
    || type === 'tag'
    || type === 'branch_single'
    || type === 'mr'
    || type === 'pipeline'
    || type === 'projectid';
  const projectIdParts = type === 'projectid' ? parseProjectIdLabel(safeValue) : null;
  const pipelineParts = type === 'pipeline'
    ? safeValue.match(/^(.*?)\s+(#[^\s]+)$/)
    : null;
  const styleVars: ShiTagLabelStyleVars = {
    '--shi-tag-bg': branchPairTone
      ? extendedToken.blue2
      : type === 'projectid'
        ? token.colorFillTertiary
        : token.colorFill,
    '--shi-tag-color': branchPairTone
      ? extendedToken.blue6
      : type === 'projectid'
        ? token.colorTextTertiary
        : token.colorTextSecondary,
    '--shi-tag-icon-color': branchPairTone
      ? extendedToken.blue6
      : token.colorTextSecondary,
    '--shi-tag-pair-arrow-color': token.colorTextSecondary,
    '--shi-tag-radius': `${token.borderRadius}px`,
    '--shi-tag-padding-block': '4px',
    '--shi-tag-padding-inline': '6px',
    '--shi-tag-font-size': `${token.fontSizeSM}px`,
    '--shi-tag-line-height': '16px',
    '--shi-tag-icon-size': type === 'branch_single' ? '12px' : `${token.fontSize}px`,
  };
  const rootClassName = [
    styles.label,
    branchPairTone ? styles.labelBranch : styles.labelNeutral,
    type === 'projectid' ? styles.labelProjectId : '',
    clickable ? styles.labelButton : '',
    className ?? '',
  ].filter(Boolean).join(' ');
  const valueClassName = [
    styles.value,
    branchPairTone ? styles.valueBranch : styles.valueNeutral,
  ].join(' ');
  const content = type === 'projectid' ? (
    <span className={styles.projectIdWrap}>
      <span className={styles.projectIdPrefix} title={projectIdParts?.prefix}>
        {projectIdParts?.prefix}
      </span>
      <span className={styles.projectIdValue} title={projectIdParts?.id}>
        {projectIdParts?.id}
      </span>
    </span>
  ) : (
    <>
      {showIcon && type !== 'branch' ? icon ?? renderLabelIcon(type) : null}
      {pipelineParts ? (
        <span className={styles.pipelineWrap} title={safeValue}>
          <span className={styles.pipelinePrefix}>{pipelineParts[1]}</span>
          <span className={styles.pipelineSuffix}>{pipelineParts[2]}</span>
        </span>
      ) : (
        <span className={styles.valueWrap}>
          <span className={valueClassName} title={safeValue}>
            {safeValue}
          </span>
        </span>
      )}
    </>
  );

  if (!branchPairTone && !neutralTone) {
    return null;
  }

  if (clickable) {
    return (
      <button
        type="button"
        className={rootClassName}
        style={{ ...styleVars, ...resolveMaxWidth(maxWidth) }}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={rootClassName} style={{ ...styleVars, ...resolveMaxWidth(maxWidth) }}>
      {content}
    </span>
  );
}

export function ShiTagBranchPair({
  sourceBranch,
  targetBranch,
  className,
  sourceMaxWidth,
  targetMaxWidth,
  onSourceClick,
  onTargetClick,
}: ShiTagBranchPairProps) {
  return (
    <div className={[styles.pair, className ?? ''].join(' ').trim()}>
      <ShiTagLabel
        type="branch"
        value={sourceBranch}
        className={styles.pairItem}
        maxWidth={sourceMaxWidth}
        onClick={onSourceClick}
      />
      <RightOutlined className={styles.pairArrow} />
      <ShiTagLabel
        type="branch"
        value={targetBranch}
        className={styles.pairItem}
        maxWidth={targetMaxWidth}
        onClick={onTargetClick}
      />
    </div>
  );
}

export default function ShiTag_Labels(props: ShiTag_LabelsProps) {
  return <ShiTagBranchPair {...props} />;
}
