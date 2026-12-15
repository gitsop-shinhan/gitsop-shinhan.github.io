'use client';

import { Progress } from 'antd';
import styles from './index.module.css';

interface TempProgress_TableLoadingProps {
  /** 0 ~ 100 진행률 */
  percent: number;
  /** true일 때만 표시 */
  active?: boolean;
}

export default function TempProgress_TableLoading({
  percent,
  active = true,
}: TempProgress_TableLoadingProps) {
  if (!active) return null;
  const safePercent = Math.max(0, Math.min(100, percent));

  return (
    <div className={styles.wrapper}>
      <Progress
        percent={safePercent}
        showInfo={false}
        size="small"
        status="active"
        strokeColor="#587FFF"
        railColor="#EBEFF5"
        className={styles.bar}
      />
    </div>
  );
}

export type { TempProgress_TableLoadingProps };
