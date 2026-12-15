'use client';

import { useCallback, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Empty, Spin, Tree } from 'antd';
import type { DataNode, EventDataNode } from 'antd/es/tree';
import { DownOutlined, FileOutlined, FolderOpenOutlined, FolderOutlined } from '@/components/common/icons';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import styles from './file-tree-sidebar.module.css';

export interface FileTreeSidebarProps {
  treeData: DataNode[];
  selectedKeys?: React.Key[];
  expandedKeys?: React.Key[];
  onExpand?: (
    keys: React.Key[],
    info: { node: EventDataNode<DataNode>; expanded: boolean },
  ) => void;
  onSelect?: (keys: React.Key[]) => void;
  loading?: boolean;
  emptyLabel?: string;
  title?: ReactNode;
  className?: string;
  allowHorizontalScroll?: boolean;
}

export default function FileTreeSidebar({
  treeData,
  selectedKeys: selectedKeysProp,
  expandedKeys: expandedKeysProp,
  onExpand: onExpandProp,
  onSelect,
  loading = false,
  emptyLabel,
  title,
  className,
  allowHorizontalScroll = false,
}: FileTreeSidebarProps) {
  // --- 내부 상태 (외부에서 제어하지 않을 때 사용) ---
  const [internalExpandedKeys, setInternalExpandedKeys] = useState<
    React.Key[]
  >([]);

  const isExpandedControlled = expandedKeysProp !== undefined;
  const expandedKeys = isExpandedControlled
    ? expandedKeysProp
    : internalExpandedKeys;

  const handleExpand = useCallback(
    (
      keys: React.Key[],
      info: { node: EventDataNode<DataNode>; expanded: boolean },
    ) => {
      if (onExpandProp) {
        onExpandProp(keys, info);
      }
      if (!isExpandedControlled) {
        setInternalExpandedKeys(keys);
      }
    },
    [onExpandProp, isExpandedControlled],
  );

  const handleSelect = useCallback(
    (keys: React.Key[]) => {
      onSelect?.(keys);
    },
    [onSelect],
  );

  // --- 아이콘 렌더 ---
  const switcherIcon = useMemo(
    () =>
      function SwitcherIcon({ expanded }: { expanded?: boolean }) {
        return (
          <DownOutlined
            style={{ fontSize: 12, color: 'var(--ant-color-text)', transform: expanded ? undefined : 'rotate(-90deg)' }}
          />
        );
      },
    [],
  );

  const nodeIcon = useMemo(
    () =>
      function NodeIcon(nodeProps: { isLeaf?: boolean; expanded?: boolean }) {
        if (nodeProps.isLeaf) {
          return <FileOutlined style={{ fontSize: 16, color: 'var(--color-primary)' }} />;
        }
        return nodeProps.expanded ? (
          <FolderOpenOutlined style={{ fontSize: 16, color: 'var(--color-text-secondary)' }} />
        ) : (
          <FolderOutlined style={{ fontSize: 16, color: 'var(--color-text-secondary)' }} />
        );
      },
    [],
  );

  // --- 렌더링 ---
  if (loading) {
    return (
      <div className={className}>
        {title}
        <div className={styles.loadingBox}>
          <Spin size="small" />
        </div>
      </div>
    );
  }

  if (treeData.length === 0) {
    return (
      <div className={className}>
        {title}
        <div className={styles.emptyBox}>
          <Empty
            image={(<RepositoryEmptyStateImage />)}
            description={emptyLabel}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {title}
      <div className={`${styles.treeWrapper} ${allowHorizontalScroll ? styles.treeWrapperScrollable : ''}`}>
        <Tree
          virtual={false}
          showIcon
          showLine={{ showLeafIcon: false }}
          switcherIcon={switcherIcon}
          icon={nodeIcon}
          treeData={treeData}
          selectedKeys={selectedKeysProp}
          expandedKeys={expandedKeys}
          onExpand={handleExpand}
          onSelect={handleSelect}
          autoExpandParent={false}
          style={{ background: 'transparent' }}
        />
      </div>
    </div>
  );
}
