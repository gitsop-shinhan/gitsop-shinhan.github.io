'use client';

import type { CSSProperties } from 'react';

export type ShiIconSecuritySeverityLevel =
  | 'critical'
  | 'veryHigh'
  | 'high'
  | 'medium'
  | 'low'
  | 'veryLow';

export interface ShiIconSecuritySeverityMarkerProps {
  level: ShiIconSecuritySeverityLevel;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

const MARKER_SPECS: Record<
  ShiIconSecuritySeverityLevel,
  { fill: string; path?: string; circle?: { cx: number; cy: number; r: number } }
> = {
  critical: {
    fill: '#820014',
    path: 'M5.5095 1.58127C5.81276 1.40618 6.1864 1.40618 6.48967 1.58127L9.58135 3.36625C9.88461 3.54134 10.0714 3.86492 10.0714 4.2151V7.78506C10.0714 8.13525 9.88461 8.45883 9.58135 8.63392L6.48967 10.4189C6.1864 10.594 5.81276 10.594 5.5095 10.4189L2.41782 8.63392C2.11455 8.45883 1.92773 8.13525 1.92773 7.78506V4.2151C1.92773 3.86492 2.11455 3.54134 2.41782 3.36625L5.5095 1.58127Z',
  },
  veryHigh: {
    fill: '#CF1322',
    path: 'M5.29289 1.70711C5.68342 1.31658 6.31658 1.31658 6.70711 1.70711L10.2929 5.29289C10.6834 5.68342 10.6834 6.31658 10.2929 6.70711L6.70711 10.2929C6.31658 10.6834 5.68342 10.6834 5.29289 10.2929L1.70711 6.70711C1.31658 6.31658 1.31658 5.68342 1.70711 5.29289L5.29289 1.70711Z',
  },
  high: {
    fill: '#D46B08',
    path: 'M5.29289 1.70711C5.68342 1.31658 6.31658 1.31658 6.70711 1.70711L10.2929 5.29289C10.6834 5.68342 10.6834 6.31658 10.2929 6.70711L6.70711 10.2929C6.31658 10.6834 5.68342 10.6834 5.29289 10.2929L1.70711 6.70711C1.31658 6.31658 1.31658 5.68342 1.70711 5.29289L5.29289 1.70711Z',
  },
  medium: {
    fill: '#FAAD14',
    path: 'M6.86603 9.5C6.48113 10.1667 5.51887 10.1667 5.13397 9.5L1.66987 3.5C1.28497 2.83333 1.7661 2 2.5359 2L9.4641 2C10.2339 2 10.715 2.83333 10.3301 3.5L6.86603 9.5Z',
  },
  low: {
    fill: '#FFEC3D',
    circle: { cx: 5.99951, cy: 6, r: 4.44287 },
  },
  veryLow: {
    fill: '#BAE637',
    circle: { cx: 5.99951, cy: 6, r: 4.44287 },
  },
};

export default function ShiIcon_SecuritySeverityMarker({
  level,
  size = 12,
  className,
  style,
}: ShiIconSecuritySeverityMarkerProps) {
  const spec = MARKER_SPECS[level];

  return (
    <span
      aria-hidden
      className={className}
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: '0 0 auto',
        lineHeight: 0,
        ...style,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 12 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {spec.path ? (
          <path d={spec.path} fill={spec.fill} />
        ) : (
          <circle cx={spec.circle!.cx} cy={spec.circle!.cy} r={spec.circle!.r} fill={spec.fill} />
        )}
      </svg>
    </span>
  );
}
