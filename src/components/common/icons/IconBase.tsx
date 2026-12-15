'use client';

import { forwardRef } from 'react';
import type { CSSProperties, ComponentType, SVGProps } from 'react';
import type { AppIconProps } from './types';
import styles from './icon-base.module.css';

type SvgModuleLike =
  | ComponentType<SVGProps<SVGSVGElement>>
  | {
      default?: unknown;
      ReactComponent?: ComponentType<SVGProps<SVGSVGElement>>;
      src?: string;
    };

interface IconBaseProps extends AppIconProps {
  component: SvgModuleLike;
  defaultSpin?: boolean;
}

const joinClassName = (...classNames: Array<string | undefined | false>) => (
  classNames.filter(Boolean).join(' ')
);

const resolveSvgComponent = (source: SvgModuleLike) => {
  if (typeof source === 'function') {
    return source;
  }

  if (source && typeof source === 'object') {
    if (typeof source.ReactComponent === 'function') {
      return source.ReactComponent;
    }

    if (typeof source.default === 'function') {
      return source.default as ComponentType<SVGProps<SVGSVGElement>>;
    }
  }

  return null;
};

const resolveSvgSourceUrl = (source: SvgModuleLike) => {
  if (!source || typeof source !== 'object') {
    return null;
  }

  if (typeof source.src === 'string') {
    return source.src;
  }

  if (source.default && typeof source.default === 'object' && 'src' in source.default) {
    const nestedSrc = (source.default as { src?: unknown }).src;
    return typeof nestedSrc === 'string' ? nestedSrc : null;
  }

  if (typeof source.default === 'string') {
    return source.default;
  }

  return null;
};

const IconBase = forwardRef<HTMLSpanElement, IconBaseProps>(function IconBase(
  {
    component: SvgComponent,
    className,
    style,
    spin = false,
    rotate,
    color,
    twoToneColor,
    ariaLabel,
    defaultSpin = false,
    ...restProps
  },
  ref,
) {
  const shouldSpin = spin || defaultSpin;
  const mergedStyle: CSSProperties = {
    ...style,
    color: twoToneColor ?? color ?? style?.color,
    transform: rotate !== undefined ? `rotate(${rotate}deg)` : style?.transform,
  };
  const ResolvedSvgComponent = resolveSvgComponent(SvgComponent);
  const resolvedSvgSourceUrl = ResolvedSvgComponent ? null : resolveSvgSourceUrl(SvgComponent);
  const content = ResolvedSvgComponent ? (
    <ResolvedSvgComponent />
  ) : resolvedSvgSourceUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=''
      aria-hidden='true'
      draggable={false}
      src={resolvedSvgSourceUrl}
      style={{ display: 'block', width: '1em', height: '1em' }}
    />
  ) : null;

  return (
    <span
      ref={ref}
      className={joinClassName('anticon', styles.root, className)}
      style={mergedStyle}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      role={ariaLabel ? 'img' : undefined}
      {...restProps}
    >
      {shouldSpin ? <span className={styles.spinLayer}>{content}</span> : content}
    </span>
  );
});

export default IconBase;
