import type { FileTreeSidebarProps } from '@/components/common/file-tree-sidebar';
import { itemsToTreeData } from '@/hooks/useRepositoryTree';

const baseItems = [
  { id: '1', path: 'src/app/(repo)/merge-requests/[mergeRequestIid]/page.tsx' },
  { id: '2', path: 'src/components/merge-requests/mr-detail-screen/index.tsx' },
  { id: '3', path: 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.tsx' },
  { id: '4', path: 'src/components/common/diff/code-diff-viewer/index.tsx' },
  { id: '5', path: 'messages/ko.json' },
];

type FileTreeSidebarScenario = Pick<
  FileTreeSidebarProps,
  'treeData' | 'selectedKeys' | 'onSelect' | 'emptyLabel' | 'loading'
>;

export const fileTreeViewerScenarios: {
  happyPath: FileTreeSidebarScenario;
  emptyResult: FileTreeSidebarScenario;
  slowNetwork: FileTreeSidebarScenario;
} = {
  happyPath: {
    treeData: itemsToTreeData(baseItems),
    selectedKeys: ['file:3'],
    onSelect: () => {},
  },
  emptyResult: {
    treeData: [],
    emptyLabel: '표시할 파일이 없습니다.',
  },
  slowNetwork: {
    treeData: [],
    loading: true,
  },
};
