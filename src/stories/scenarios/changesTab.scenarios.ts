import type { ChangesTabProps } from '@/components/merge-requests/mr-detail-screen/tabs/changes-tab';
import { withNetworkSim } from './_scenarios.template';

type Scenario = ChangesTabProps;

const longOldCode = Array.from({ length: 80 }, (_, index) => `const line${index + 1} = ${index + 1};`).join('\n');
const longNewCode = Array.from({ length: 80 }, (_, index) => {
  if (index === 38) return `const line${index + 1} = ${index + 101};`;
  if (index === 39) return `const line${index + 1} = ${index + 201};`;
  return `const line${index + 1} = ${index + 1};`;
}).join('\n');

const basePreviews = [
  {
    id: 'diff-1',
    filename: 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/commits/[ref]/page.tsx',
    oldCode: `import CommitDetailScreen from '@/components/commits/commit-detail-screen';\n\nexport default function Page() {\n  return null;\n}\n`,
    newCode: `import CommitDetailScreen from '@/components/commits/commit-detail-screen';\nimport { createCommitDetailScreenActions } from '@/components/commits/commit-detail-screen/actions';\n\nexport default function Page() {\n  return <CommitDetailScreen actions={createCommitDetailScreenActions()} data={{} as never} />;\n}\n`,
    comments: [
      {
        id: 'comment-1',
        reviewId: 101,
        reviewType: '단순리뷰',
        authorName: '박지윤',
        authorUserId: 'reviewer-a',
        createdAt: '2026-03-08T10:00:00Z',
        text: '이 화면이 최초 선택 대상으로 보이는지 확인해주세요.',
        line: {
          side: 'new' as const,
          lineNumber: 4,
        },
      },
    ],
  },
  {
    id: 'diff-2',
    filename: 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.tsx',
    oldCode: `const [selectedFileId, setSelectedFileId] = useState('');\nconst [viewType, setViewType] = useState<ViewType>('split');\n`,
    newCode: `const [selectedFileId, setSelectedFileId] = useState(previews[0]?.id ?? '');\nconst [expandedKeys, setExpandedKeys] = useState<string[]>([]);\nconst [viewType, setViewType] = useState<ViewType>('split');\n`,
    comments: [],
  },
  {
    id: 'diff-3',
    filename: 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.module.css',
    oldCode: `.layout {\n  display: flex;\n  height: calc(100dvh - 230px);\n}\n`,
    newCode: `.layout {\n  display: flex;\n  align-items: flex-start;\n}\n`,
    comments: [],
  },
];

const baseToolbar = {
  sourceBranchLabel: 'feature/update-file-style',
  targetBranchLabel: 'main',
  filesChanged: basePreviews.length,
  additions: 14,
  deletions: 1,
} satisfies NonNullable<ChangesTabProps['toolbar']>;

export const changesTabScenarios: {
  happyPath: Scenario;
  figmaCollapsedSplit: Scenario;
  figmaExpandedSplit: Scenario;
  figmaExpandedInline: Scenario;
  secondaryFileFocused: Scenario;
  longDiffCollapsed: Scenario;
  emptyResult: Scenario;
  error: Scenario;
  staleLineEdit: Scenario;
  legacyComment: Scenario;
} = {
  happyPath: {
    previews: basePreviews,
    toolbar: baseToolbar,
    currentUserCandidateIds: ['reviewer-a'],
    initialSidebarCollapsed: false,
    initialViewType: 'split',
    onAddFileComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
    onUpdateComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
  },
  figmaCollapsedSplit: {
    previews: basePreviews,
    toolbar: baseToolbar,
    currentUserCandidateIds: ['reviewer-a'],
    initialSidebarCollapsed: true,
    initialViewType: 'split',
    onAddFileComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
    onUpdateComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
  },
  figmaExpandedSplit: {
    previews: basePreviews,
    toolbar: baseToolbar,
    currentUserCandidateIds: ['reviewer-a'],
    initialSidebarCollapsed: false,
    initialViewType: 'split',
    onAddFileComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
    onUpdateComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
  },
  figmaExpandedInline: {
    previews: basePreviews,
    toolbar: baseToolbar,
    currentUserCandidateIds: ['reviewer-a'],
    initialSidebarCollapsed: false,
    initialViewType: 'unified',
    onAddFileComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
    onUpdateComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
  },
  secondaryFileFocused: {
    previews: [basePreviews[1], basePreviews[0], basePreviews[2]],
    toolbar: baseToolbar,
    currentUserCandidateIds: ['reviewer-a'],
    onAddFileComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
    onUpdateComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
  },
  longDiffCollapsed: {
    previews: [
      {
        id: 'diff-long',
        filename: 'src/components/merge-requests/mr-detail-screen/tabs/long-diff-example.ts',
        oldCode: longOldCode,
        newCode: longNewCode,
        comments: [],
      },
      ...basePreviews,
    ],
    toolbar: {
      ...baseToolbar,
      filesChanged: baseToolbar.filesChanged + 1,
      additions: baseToolbar.additions + 2,
    },
    currentUserCandidateIds: ['reviewer-a'],
    onAddFileComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
    onUpdateComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
  },
  emptyResult: {
    previews: [],
    toolbar: {
      ...baseToolbar,
      filesChanged: 0,
      additions: 0,
      deletions: 0,
    },
  },
  error: {
    previews: basePreviews,
    toolbar: baseToolbar,
    currentUserCandidateIds: ['reviewer-a'],
    onAddFileComment: withNetworkSim(async () => undefined, {
      shouldError: true,
      errorMessage: 'Failed to create comment',
    }),
    onUpdateComment: withNetworkSim(async () => undefined, {
      shouldError: true,
      errorMessage: 'Failed to update comment',
    }),
  },
  staleLineEdit: {
    previews: [
      {
        ...basePreviews[0],
        comments: [
          {
            ...basePreviews[0].comments[0],
            line: {
              side: 'new' as const,
              lineNumber: 40,
            },
          },
        ],
      },
      ...basePreviews.slice(1),
    ],
    toolbar: baseToolbar,
    currentUserCandidateIds: ['reviewer-a'],
    onAddFileComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
    onUpdateComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
  },
  legacyComment: {
    previews: [
      {
        ...basePreviews[0],
        comments: [
          {
            id: 'legacy-comment-1',
            authorName: '박지윤',
            authorUserId: 'reviewer-a',
            createdAt: '2026-03-08T10:00:00Z',
            text: '레거시 코멘트라 수정 메타데이터가 없습니다.',
            line: {
              side: 'new' as const,
              lineNumber: 4,
            },
          },
        ],
      },
      ...basePreviews.slice(1),
    ],
    toolbar: baseToolbar,
    currentUserCandidateIds: ['reviewer-a'],
    onAddFileComment: withNetworkSim(async () => undefined, { delayMs: 300 }),
  },
};
