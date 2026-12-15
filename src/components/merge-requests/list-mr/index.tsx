'use client';

import type { ListMRItemData } from '@/types/merge-request';
import ShiCard_MyMR from '@/components/common/shi-card/my-mr';
import styles from './index.module.css';

export type { ListMRItemData };

interface ListMRProps {
  items: ListMRItemData[];
  buttonText?: string;
  onItemClick?: (id: number) => void;
  onButtonClick?: (id: number) => void;
  buttonDisabledId?: number | null;
}

export default function ListMR({
  items,
  buttonText,
  onItemClick,
  onButtonClick,
  buttonDisabledId,
}: ListMRProps) {
  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <ShiCard_MyMR
          key={item.id}
          data={item}
          buttonText={buttonText}
          buttonDisabled={buttonDisabledId === item.id}
          onClick={() => onItemClick?.(item.id)}
          onButtonClick={() => onButtonClick?.(item.id)}
        />
      ))}
    </div>
  );
}
