import type { MergeRequestDetailActions } from '@/components/merge-requests/mr-detail-screen/actions';
import type { MergeRequestDetailData } from '@/components/merge-requests/mr-detail-screen/types';
import type { MRDetailScreenProps } from '@/components/merge-requests/mr-detail-screen';
import type { MRCreateTaskOption, MRCreateTaskProjectOption } from '@/components/merge-requests/mr-create-screen/types';
import { mockMergeRequestDetail } from '@/components/merge-requests/mr-detail-screen/fixture';
import { activityRenderTypeCase2eMrCommentThreads } from './activityRenderTypes.scenarios';
import type { ReviewActivityTemplate, ReviewThread } from '@/types/review';
import type { AnyActivityEventCode } from '@/types/activity';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const overLimitDescription = '가'.repeat(1001);

const taskProjectSearchOptions: MRCreateTaskProjectOption[] = [
  {
    value: 'project:101',
    label: '고객 채널 고도화 (CC-101)',
    projectId: 101,
  },
  {
    value: 'project:102',
    label: '계정 보안 개선 (SEC-102)',
    projectId: 102,
  },
];

const taskSearchOptionsByProject: Record<number, MRCreateTaskOption[]> = {
  101: [
    {
      value: '101:438',
      label: '#438 MR 리뷰 코멘트 UX 개선',
      taskCode: 'CC-101-438',
      taskId: 438,
      projectId: 101,
      projectLabel: '고객 채널 고도화 (CC-101)',
      searchText: '고객 채널 고도화 CC-101-438 MR 리뷰 코멘트 UX 개선',
      milestone: {
        milestoneId: 11,
        name: 'Sprint 12',
        statusLabel: '진행중',
        progressPercent: 68,
        startDate: '2026-02-01',
        endDate: '2026-02-20',
        overdueText: '만료됨',
      },
    },
  ],
  102: [
    {
      value: '102:452',
      label: '#452 권한 예외 처리 보강',
      taskCode: 'SEC-102-452',
      taskId: 452,
      projectId: 102,
      projectLabel: '계정 보안 개선 (SEC-102)',
      searchText: '계정 보안 개선 SEC-102-452 권한 예외 처리 보강',
    },
  ],
} as const;

const baseActions: MergeRequestDetailActions = {
  onSearchTaskProjects: async (keyword) => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    if (!normalizedKeyword) {
      return taskProjectSearchOptions;
    }

    return taskProjectSearchOptions.filter((project) => project.label.toLowerCase().includes(normalizedKeyword));
  },
  onSearchTasks: async ({ keyword, projectId }) => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    const candidates = taskSearchOptionsByProject[projectId as keyof typeof taskSearchOptionsByProject] ?? [];
    if (!normalizedKeyword) {
      return [...candidates];
    }

    return candidates.filter((task) => (task.searchText ?? '').toLowerCase().includes(normalizedKeyword));
  },
  onResolveTaskMilestone: async (taskValue) => {
    const allTasks: MRCreateTaskOption[] = Object.values(taskSearchOptionsByProject).flat();
    return allTasks.find((task) => task.value === taskValue)?.milestone ?? null;
  },
  onAddComment: async () => {},
  onUpdateComment: async () => {},
  onApproveWithComment: async () => {},
  onRejectWithComment: async () => {},
  onResolveThread: async () => {},
  onApprove: async () => {},
  onCancelApproval: async () => {},
  onOpenInGitlab: () => {},
  onToggleMrStatus: async () => 'C',
  onRebase: async () => {},
  onUpdateMergeRequest: async () => {},
  onMerge: async () => {},
};

const emptyData: MergeRequestDetailData = {
  ...mockMergeRequestDetail,
  mr: {
    ...mockMergeRequestDetail.mr,
    mrDesc: '',
    reviewerId: '',
    reviewerNm: null,
    approveStatus: 'pending',
  },
  reviews: [],
  ui: {
    ...mockMergeRequestDetail.ui,
    canCurrentUserApprove: false,
    pipelineStatus: 'no_pipeline',
    labels: [],
    stats: undefined,
    approvalSummary: {
      required: 2,
      approved: 0,
    },
    threads: [],
  },
};

const createTestTargetScenarioData = (
  overrides: Partial<MergeRequestDetailData> = {},
): MergeRequestDetailData => {
  const defaultApproverInfo = {
    type: 'target',
    process: {
      total: 2,
      processing: 1,
    },
    mrApproveUsers: [
      {
        userId: '19102143',
        userNm: '홍인택',
        reviewId: '15',
        status: true,
      },
      {
        userId: '20200080',
        userNm: '김여리',
        reviewId: '16',
        status: false,
      },
    ],
  } satisfies NonNullable<MergeRequestDetailData['ui']['approverInfo']>;

  return {
    ...mockMergeRequestDetail,
    ...overrides,
    mr: {
      ...mockMergeRequestDetail.mr,
      targetBranchNm: 'test',
      ...(overrides.mr ?? {}),
    },
    ui: {
      ...mockMergeRequestDetail.ui,
      canCurrentUserMerge: true,
      approvalSummary: {
        required: 2,
        approved: 1,
        processing: 1,
      },
      approverInfo: defaultApproverInfo,
      reviewers: [
        {
          id: '19102143',
          name: '홍인택',
          username: '19102143',
          userRoleCode: 'PJM1',
        },
        {
          id: '20200080',
          name: '김여리',
          username: '20200080',
          userRoleCode: 'PJL1',
        },
      ],
      testApproveStatus: {
        ecams: false,
        rinoSec: true,
        itbpi: false,
      },
      ...(overrides.ui ?? {}),
    },
  };
};

const createApprovalActivityThread = (input: {
  threadId: number;
  reviewId: number;
  userId: string;
  userNm: string;
  eventCode: string;
  comment: string;
  createdAt: string;
}): ReviewThread => ({
  id: input.threadId,
  status: 'open',
  reviews: [
    {
      id: input.reviewId,
      parentId: 0,
      mrInfoSeq: String(mockMergeRequestDetail.mr.mrInfoSeq ?? '2001'),
      userId: input.userId,
      userNm: input.userNm,
      reviewText: {
        type: input.eventCode,
        comment: input.comment,
      },
      createAt: input.createdAt,
    },
  ],
});

type TemporaryActivityEntity = {
  key: string;
  entityKey: string;
  eventCode: AnyActivityEventCode;
  actorId: string;
  actorName: string;
  comment: string;
  createdAt: string;
  status?: 'open' | 'resolved';
  filePath?: string;
  newLine?: number;
  oldCode?: string;
  newCode?: string;
  activityTemplate?: ReviewActivityTemplate;
};

/**
 * TODO(activity-temporary-storybook): remove after activity API contract is finalized.
 *
 * Temporary fixture entities for MR detail Activity demos in Storybook.
 * - Scope: demo-only (not runtime API response model)
 * - Source: `tmp/[GITSOP] Activity.xlsx` event definitions
 * - Design note: this is intentionally flat and human-readable so planners/designers
 *   can quickly validate event copy before backend integration.
 * - Reference: docs/activity-temporary-design.md
 */
const TEMP_ACTIVITY_ENTITIES: TemporaryActivityEntity[] = [
  {
    key: 'mrCreated',
    entityKey: 'mr-created',
    eventCode: 'MR_CREATED',
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: '[MR_CREATED] MR !218을 생성했습니다.',
    createdAt: '2026-02-13T09:12:00Z',
  },
  {
    key: 'mrApproval',
    entityKey: 'mr-approval',
    eventCode: 'MR_APPROVAL',
    actorId: 'u-minho',
    actorName: 'Minho Lee',
    comment: '[MR_APPROVAL] MR !218을 승인했습니다.',
    createdAt: '2026-02-13T09:25:00Z',
  },
  {
    key: 'commitsPushed',
    entityKey: 'commit-pushed',
    eventCode: 'COMMITS_PUSHED',
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: "[COMMITS_PUSHED] feature/profile-badge 브랜치에 Commit 'fix: null guard for profile'을 푸시했습니다.",
    createdAt: '2026-02-13T09:31:00Z',
    filePath: 'src/components/ProfileCard.tsx',
    newLine: 14,
    oldCode: `const profile = getProfile(user);
const name = profile.name;
return name;`,
    newCode: `const profile = getProfile(user);
if (!profile) return '-';
const name = profile.name;
return name;`,
  },
  {
    key: 'commentAddedV1',
    entityKey: 'comment-general-1',
    eventCode: 'COMMENT_ADDED',
    actorId: 'u-sora',
    actorName: 'Sora Choi',
    comment: 'null 체크 로직은 좋은데, fallback 문자열을 상수로 분리하면 더 읽기 쉬울 것 같아요.',
    createdAt: '2026-02-13T09:39:00Z',
  },
  {
    key: 'diffCommentAddedV1',
    entityKey: 'diff-thread-1',
    eventCode: 'DIFF_COMMENT_ADDED',
    actorId: 'u-minho',
    actorName: 'Minho Lee',
    comment: '배지 대비가 낮아서 접근성 경고가 납니다. 활성 상태 색상 재검토 부탁드려요.',
    createdAt: '2026-02-13T09:44:00Z',
    filePath: 'src/components/UserBadge.tsx',
    newLine: 18,
    oldCode: `const badgeColor = isActive ? 'green' : 'gray';
return <Badge color={badgeColor} />;`,
    newCode: `const badgeColor = isActive ? 'lime' : 'gray';
return <Badge color={badgeColor} bordered />;`,
  },
  {
    key: 'pipelineFailed',
    entityKey: 'pipeline-482',
    eventCode: 'PIPELINE_FAILED',
    actorId: 'u-system',
    actorName: 'System',
    comment: '[PIPELINE_FAILED] Pipeline #482가 실패했습니다.',
    createdAt: '2026-02-13T10:01:00Z',
  },
  {
    key: 'securityStarted',
    entityKey: 'plugin-jikirino-1',
    eventCode: 'SECURITY_STARTED',
    actorId: 'u-rino',
    actorName: '지키리노',
    comment: '취약점 점검을 시작했습니다.',
    createdAt: '2026-02-13T10:05:00Z',
  },
  {
    key: 'commentEditedFinal',
    entityKey: 'comment-general-1',
    eventCode: 'COMMENT_EDITED',
    actorId: 'u-sora',
    actorName: 'Sora Choi',
    comment: 'null 체크 로직은 좋은데, fallback 문자열을 상수로 분리하고 i18n key로 연결해 주세요.',
    createdAt: '2026-02-13T10:07:00Z',
  },
  {
    key: 'commentLongMarkdown',
    entityKey: 'comment-long-markdown',
    eventCode: 'COMMENT_ADDED',
    actorId: 'u-sora',
    actorName: 'Sora Choi',
    comment: `검토 메모를 정리했습니다.

1. Include the full database query in the merge request description.
2. Include the query execution plan.
3. Request a database review.
4. Add a null guard before mapping.
5. Move fallback strings into i18n.
6. Split the render path into smaller helpers.
7. Re-run the pipeline after the schema change.
8. Verify rollback behavior on migration.
9. Attach screenshots for the empty state.
10. Confirm accessibility contrast on badges.
11. Validate cache invalidation after publish.
12. Add rollout monitoring notes.
13. Re-check the security findings after merge.
14. Document the changed API contract.
15. Share release notes with reviewers.`,
    createdAt: '2026-02-13T10:08:00Z',
  },
  {
    key: 'diffCommentResolvedFinal',
    entityKey: 'diff-thread-1',
    eventCode: 'DIFF_COMMENT_RESOLVED',
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: '접근성 대비 이슈 수정했습니다. 확인 후 resolve 처리합니다.',
    createdAt: '2026-02-13T10:09:00Z',
    status: 'resolved',
    filePath: 'src/components/UserBadge.tsx',
    newLine: 18,
    oldCode: `const badgeColor = isActive ? 'green' : 'gray';
return <Badge color={badgeColor} />;`,
    newCode: `const badgeColor = isActive ? 'lime' : 'gray';
return <Badge color={badgeColor} bordered />;`,
  },
  {
    key: 'securityFoundFinal',
    entityKey: 'plugin-jikirino-1',
    eventCode: 'SECURITY_FOUND',
    actorId: 'u-rino',
    actorName: '지키리노',
    comment: '소스코드 취약점 점검에서 최소 76개의 새로운 취약점이 감지되었습니다.\n매우위험 4개, 높음 12개',
    createdAt: '2026-02-13T10:11:00Z',
  },
  {
    key: 'rebaseRequired',
    entityKey: 'plugin-rebase-1',
    eventCode: 'REBASE_REQUIRED',
    actorId: 'u-system',
    actorName: 'System',
    comment: '[REBASE_REQUIRED] 대상 브랜치 변경으로 rebase가 필요합니다.',
    createdAt: '2026-02-13T10:15:00Z',
  },
  {
    key: 'rebasedFinal',
    entityKey: 'plugin-rebase-1',
    eventCode: 'REBASED',
    actorId: 'u-system',
    actorName: 'System',
    comment: 'rebase가 완료되었습니다. 최신 타겟 브랜치 기준으로 업데이트되었습니다.',
    createdAt: '2026-02-13T10:17:00Z',
    status: 'resolved',
  },
  {
    key: 'conflictDetected',
    entityKey: 'conflict-detected',
    eventCode: 'CONFLICT_DETECTED',
    actorId: 'u-system',
    actorName: 'System',
    comment: '[CONFLICT_DETECTED] 병합 충돌을 감지했습니다.',
    createdAt: '2026-02-13T10:19:00Z',
    status: 'resolved',
  },
  {
    key: 'mrMerged',
    entityKey: 'mr-merged',
    eventCode: 'MR_MERGED',
    actorId: 'u-gita',
    actorName: '김신한',
    comment: "Merge 세부정보\n• 변경 사항이 0b6908a9(커밋이 스쿼시됨)와 함께 master에 머지되었습니다.\n• 소스 브랜치를 삭제했습니다.",
    createdAt: '2026-02-13T10:21:00Z',
    status: 'resolved',
  },
];

const ACTIVITY_ENRICHMENT_CASE_ENTITIES: TemporaryActivityEntity[] = [
  {
    key: 'enrichCommitsPushed',
    entityKey: 'enrich-commits-pushed',
    eventCode: 'COMMITS_PUSHED',
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: 'feature/profile-badge 브랜치에 최신 커밋을 푸시했습니다.',
    createdAt: '2026-02-15T01:10:00Z',
    filePath: 'src/components/ProfileCard.tsx',
    newLine: 42,
    oldCode: `const profile = getProfile(user);
const name = profile.name;
return name;`,
    newCode: `const profile = getProfile(user);
if (!profile) return '-';
const name = profile.name;
return name;`,
    activityTemplate: {
      summaryKey: 'eventTemplates.COMMITS_PUSHED.summary',
      summaryValues: {
        userLabel: 'Yuna Park',
        branchLabel: 'feature/profile-badge',
        commitSha: 'a81e2c7f',
        commitMessage: 'feat: refine MR activity template',
      },
      detailKey: 'eventTemplates.COMMITS_PUSHED.detail',
      detailValues: {
        userLabel: 'Yuna Park',
        branchLabel: 'feature/profile-badge',
        commitSha: 'a81e2c7f',
        commitMessage: 'feat: refine MR activity template',
      },
      detailLines: ['src/components/ProfileCard.tsx:42'],
      requiredApis: ['mrCommits'],
      resolvedApis: ['mrCommits'],
    },
  },
  {
    key: 'enrichPipelineStarted',
    entityKey: 'enrich-pipeline-started',
    eventCode: 'PIPELINE_STARTED',
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: 'Pipeline #482를 실행했습니다.',
    createdAt: '2026-02-15T01:15:00Z',
    activityTemplate: {
      summaryKey: 'eventTemplates.PIPELINE_STARTED.summary',
      summaryValues: {
        userLabel: 'Yuna Park',
        pipelineLabel: '#482',
      },
      requiredApis: ['pipelines'],
      resolvedApis: ['pipelines'],
    },
  },
  {
    key: 'enrichPipelineRestarted',
    entityKey: 'enrich-pipeline-restarted',
    eventCode: 'PIPELINE_RESTARTED',
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: 'Pipeline #482를 다시 실행했습니다.',
    createdAt: '2026-02-15T01:20:00Z',
    activityTemplate: {
      summaryKey: 'eventTemplates.PIPELINE_RESTARTED.summary',
      summaryValues: {
        userLabel: 'Yuna Park',
        pipelineLabel: '#482',
      },
      requiredApis: ['pipelines'],
      resolvedApis: ['pipelines'],
    },
  },
  {
    key: 'enrichPipelineSucceeded',
    entityKey: 'enrich-pipeline-succeeded',
    eventCode: 'PIPELINE_SUCCEEDED',
    actorId: 'u-system',
    actorName: 'System',
    comment: 'Pipeline #482가 성공했습니다.',
    createdAt: '2026-02-15T01:25:00Z',
    activityTemplate: {
      summaryKey: 'eventTemplates.PIPELINE_SUCCEEDED.summary',
      summaryValues: {
        pipelineLabel: '#482',
      },
      requiredApis: ['pipelines'],
      resolvedApis: ['pipelines'],
    },
  },
  {
    key: 'enrichPipelineFailed',
    entityKey: 'enrich-pipeline-failed',
    eventCode: 'PIPELINE_FAILED',
    actorId: 'u-system',
    actorName: 'System',
    comment: 'Pipeline #483이 실패했습니다.',
    createdAt: '2026-02-15T01:30:00Z',
    activityTemplate: {
      summaryKey: 'eventTemplates.PIPELINE_FAILED.summary',
      summaryValues: {
        pipelineLabel: '#483',
      },
      requiredApis: ['pipelines'],
      resolvedApis: ['pipelines'],
    },
  },
  {
    key: 'enrichPipelineCanceled',
    entityKey: 'enrich-pipeline-canceled',
    eventCode: 'PIPELINE_CANCELED',
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: 'Pipeline #484 실행을 취소했습니다.',
    createdAt: '2026-02-15T01:35:00Z',
    activityTemplate: {
      summaryKey: 'eventTemplates.PIPELINE_CANCELED.summary',
      summaryValues: {
        userLabel: 'Yuna Park',
        pipelineLabel: '#484',
      },
      requiredApis: ['pipelines'],
      resolvedApis: ['pipelines'],
    },
  },
  {
    key: 'enrichSecurityStarted',
    entityKey: 'enrich-security-started',
    eventCode: 'SECURITY_STARTED',
    actorId: 'u-rino',
    actorName: '지키리노',
    comment: '보안 점검을 시작했습니다.',
    createdAt: '2026-02-15T01:40:00Z',
    activityTemplate: {
      summaryKey: 'eventTemplates.SECURITY_STARTED.summary',
      summaryValues: {},
      requiredApis: ['securityPipeline'],
      resolvedApis: ['securityPipeline'],
    },
  },
  {
    key: 'enrichSecurityCompleted',
    entityKey: 'enrich-security-completed',
    eventCode: 'SECURITY_COMPLETED',
    actorId: 'u-rino',
    actorName: '지키리노',
    comment: '보안 점검이 완료되었습니다.',
    createdAt: '2026-02-15T01:45:00Z',
    activityTemplate: {
      summaryKey: 'eventTemplates.SECURITY_COMPLETED.summary',
      summaryValues: {},
      requiredApis: ['securityPipeline'],
      resolvedApis: ['securityPipeline'],
    },
  },
  {
    key: 'enrichSecurityFound',
    entityKey: 'enrich-security-found',
    eventCode: 'SECURITY_FOUND',
    actorId: 'u-rino',
    actorName: '지키리노',
    comment: '취약점이 감지되었습니다.',
    createdAt: '2026-02-15T01:50:00Z',
    activityTemplate: {
      summaryKey: 'eventTemplates.SECURITY_FOUND.summary',
      summaryValues: {
        securityLink: '!218',
        branchLabel: 'feature/profile-badge',
        securitySummary: '치명적 1개, 높음 2개',
      },
      detailKey: 'eventTemplates.SECURITY_FOUND.detail',
      detailValues: {
        securityLink: '!218',
        branchLabel: 'feature/profile-badge',
        securitySummary: '치명적 1개, 높음 2개',
      },
      requiredApis: ['securityPipeline'],
      resolvedApis: ['securityPipeline'],
    },
  },
  {
    key: 'enrichDiffCommentAdded',
    entityKey: 'enrich-diff-comment-added',
    eventCode: 'DIFF_COMMENT_ADDED',
    actorId: 'u-minho',
    actorName: 'Minho Lee',
    comment: '이 라인에서 null guard를 보강해주세요.',
    createdAt: '2026-02-15T01:55:00Z',
    filePath: 'src/components/ProfileCard.tsx',
    newLine: 42,
    oldCode: `const profile = getProfile(user);
const name = profile.name;
return name;`,
    newCode: `const profile = getProfile(user);
if (!profile) return '-';
const name = profile.name;
return name;`,
    activityTemplate: {
      summaryKey: 'eventTemplates.DIFF_COMMENT_ADDED.summary',
      summaryValues: {
        userLabel: 'Minho Lee',
        commitSha: 'a81e2c7f',
      },
      detailLines: ['src/components/ProfileCard.tsx:42', '이 라인에서 null guard를 보강해주세요.'],
      requiredApis: ['mrDiff'],
      resolvedApis: ['mrDiff'],
    },
  },
  {
    key: 'enrichDiffCommentResolved',
    entityKey: 'enrich-diff-comment-resolved',
    eventCode: 'DIFF_COMMENT_RESOLVED',
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: '해당 코멘트를 해결 처리했습니다.',
    createdAt: '2026-02-15T02:00:00Z',
    status: 'resolved',
    filePath: 'src/components/ProfileCard.tsx',
    newLine: 42,
    oldCode: `const profile = getProfile(user);
const name = profile.name;
return name;`,
    newCode: `const profile = getProfile(user);
if (!profile) return '-';
const name = profile.name;
return name;`,
    activityTemplate: {
      summaryKey: 'eventTemplates.DIFF_COMMENT_RESOLVED.summary',
      summaryValues: {
        userLabel: 'Yuna Park',
        commitSha: 'a81e2c7f',
      },
      detailLines: ['src/components/ProfileCard.tsx:42', '해당 코멘트를 해결 처리했습니다.'],
      requiredApis: ['mrDiff'],
      resolvedApis: ['mrDiff'],
    },
  },
];

const aggregateActivityEntitiesByFirstPosition = (
  entities: TemporaryActivityEntity[],
) => {
  const byEntity = new Map<string, { firstIndex: number; latest: TemporaryActivityEntity }>();

  entities.forEach((entity, index) => {
    const existing = byEntity.get(entity.entityKey);
    if (!existing) {
      byEntity.set(entity.entityKey, { firstIndex: index, latest: entity });
      return;
    }
    const existingTime = Date.parse(existing.latest.createdAt);
    const nextTime = Date.parse(entity.createdAt);
    const shouldReplaceLatest =
      Number.isNaN(existingTime) || Number.isNaN(nextTime)
        ? true
        : nextTime >= existingTime;
    byEntity.set(entity.entityKey, {
      firstIndex: existing.firstIndex,
      latest: shouldReplaceLatest ? entity : existing.latest,
    });
  });

  return [...byEntity.values()]
    .sort((a, b) => a.firstIndex - b.firstIndex)
    .map((entry) => entry.latest);
};

/**
 * TODO(activity-temporary-storybook): replace with API mapper.
 *
 * Transforms one temporary activity entity into a single `ReviewThread` that the
 * current MR detail Activity UI can render without additional component changes.
 */
const createThreadFromActivity = (
  entity: TemporaryActivityEntity,
  index: number,
): {
  thread: ReviewThread;
  inlineDiffContext?: { oldCode: string; newCode: string };
} => {
  const threadId = 9000 + index + 1;
  const position = entity.filePath
    ? {
        positionType: 'text' as const,
        baseSha: 'activity-base-sha',
        startSha: 'activity-start-sha',
        headSha: 'activity-head-sha',
        oldPath: entity.filePath,
        newPath: entity.filePath,
        newLine: entity.newLine ?? 1,
      }
    : undefined;

  const thread: ReviewThread = {
    id: threadId,
    status: entity.status ?? 'open',
    position,
    reviews: [
      {
        id: threadId,
        parentId: 0,
        mrInfoSeq: String(mockMergeRequestDetail.mr.mrInfoSeq ?? '2001'),
        userId: entity.actorId,
        userNm: entity.actorName,
        reviewText: {
          type: entity.eventCode,
          comment: entity.comment,
          position,
          activityTemplate: entity.activityTemplate,
        },
        createAt: entity.createdAt,
      },
    ],
  };

  if (entity.oldCode && entity.newCode) {
    return {
      thread,
      inlineDiffContext: {
        oldCode: entity.oldCode,
        newCode: entity.newCode,
      },
    };
  }

  return { thread };
};

/**
 * TODO(activity-temporary-storybook): remove once activity response schema is available.
 *
 * Creates an isolated MR detail payload with exactly one Activity thread.
 * This keeps each story focused on one event type and simplifies visual QA.
 */
const createActivityDemoData = (activityKey: TemporaryActivityEntity['key']): MergeRequestDetailData => {
  const entity = TEMP_ACTIVITY_ENTITIES.find((item) => item.key === activityKey);
  if (!entity) {
    return mockMergeRequestDetail;
  }
  const index = TEMP_ACTIVITY_ENTITIES.findIndex((item) => item.key === activityKey);
  const { thread, inlineDiffContext } = createThreadFromActivity(entity, index);

  return {
    ...mockMergeRequestDetail,
    mr: {
      ...mockMergeRequestDetail.mr,
      mrTitle: `[Activity Demo] ${entity.eventCode} · ${mockMergeRequestDetail.mr.mrTitle}`,
    },
    reviews: [
      {
        id: thread.id,
        parentId: 0,
        mrInfoSeq: String(mockMergeRequestDetail.mr.mrInfoSeq ?? '2001'),
        userId: entity.actorId,
        userNm: entity.actorName,
        reviewText: {
          type: entity.eventCode,
          comment: entity.comment,
          position: thread.position,
          activityTemplate: entity.activityTemplate,
        },
        status: entity.status ?? 'active',
        createAt: entity.createdAt,
        updateAt: entity.createdAt,
      },
    ],
    ui: {
      ...mockMergeRequestDetail.ui,
      threads: [thread],
      inlineDiffContextByThreadId: inlineDiffContext
        ? { [thread.id]: inlineDiffContext }
        : {},
    },
  };
};

/**
 * TODO(activity-temporary-storybook): replace with API-backed list mapper.
 *
 * Creates one MR detail payload containing all temporary activity entities.
 * This is for sequential review of copy/ordering in a single Activity thread list.
 */
const createActivityDemoThreadListData = (): MergeRequestDetailData => {
  const threadEntries = aggregateActivityEntitiesByFirstPosition(TEMP_ACTIVITY_ENTITIES).map((entity, index) => ({
    entity,
    ...createThreadFromActivity(entity, index),
  }));

  const inlineDiffContextByThreadId = threadEntries.reduce<Record<number, { oldCode: string; newCode: string }>>(
    (acc, entry) => {
      if (entry.inlineDiffContext) {
        acc[entry.thread.id] = entry.inlineDiffContext;
      }
      return acc;
    },
    {},
  );

  return {
    ...mockMergeRequestDetail,
    mr: {
      ...mockMergeRequestDetail.mr,
      mrTitle: `[Activity Demo x10] ${mockMergeRequestDetail.mr.mrTitle}`,
    },
    reviews: threadEntries.map(({ entity, thread }) => ({
      id: thread.id,
      parentId: 0,
      mrInfoSeq: String(mockMergeRequestDetail.mr.mrInfoSeq ?? '2001'),
      userId: entity.actorId,
      userNm: entity.actorName,
      reviewText: {
        type: entity.eventCode,
        comment: entity.comment,
        position: thread.position,
        activityTemplate: entity.activityTemplate,
      },
      status: entity.status ?? 'active',
      createAt: entity.createdAt,
      updateAt: entity.createdAt,
    })),
    ui: {
      ...mockMergeRequestDetail.ui,
      threads: threadEntries.map((entry) => entry.thread),
      inlineDiffContextByThreadId,
    },
  };
};

const createActivityEnrichmentDemoData = (
  activityKey: TemporaryActivityEntity['key'],
): MergeRequestDetailData => {
  const entity = ACTIVITY_ENRICHMENT_CASE_ENTITIES.find((item) => item.key === activityKey);
  if (!entity) {
    return mockMergeRequestDetail;
  }
  const index = ACTIVITY_ENRICHMENT_CASE_ENTITIES.findIndex((item) => item.key === activityKey);
  const { thread, inlineDiffContext } = createThreadFromActivity(entity, index + 500);

  return {
    ...mockMergeRequestDetail,
    mr: {
      ...mockMergeRequestDetail.mr,
      mrTitle: `[Activity Enrichment] ${entity.eventCode} · ${mockMergeRequestDetail.mr.mrTitle}`,
    },
    reviews: [
      {
        id: thread.id,
        parentId: 0,
        mrInfoSeq: String(mockMergeRequestDetail.mr.mrInfoSeq ?? '2001'),
        userId: entity.actorId,
        userNm: entity.actorName,
        reviewText: {
          type: entity.eventCode,
          comment: entity.comment,
          position: thread.position,
          activityTemplate: entity.activityTemplate,
        },
        status: entity.status ?? 'active',
        createAt: entity.createdAt,
        updateAt: entity.createdAt,
      },
    ],
    ui: {
      ...mockMergeRequestDetail.ui,
      threads: [thread],
      inlineDiffContextByThreadId: inlineDiffContext
        ? { [thread.id]: inlineDiffContext }
        : {},
    },
  };
};

const createActivityEnrichmentThreadListData = (): MergeRequestDetailData => {
  const threadEntries = ACTIVITY_ENRICHMENT_CASE_ENTITIES.map((entity, index) => ({
    entity,
    ...createThreadFromActivity(entity, index + 500),
  }));

  const inlineDiffContextByThreadId = threadEntries.reduce<Record<number, { oldCode: string; newCode: string }>>(
    (acc, entry) => {
      if (entry.inlineDiffContext) {
        acc[entry.thread.id] = entry.inlineDiffContext;
      }
      return acc;
    },
    {},
  );

  return {
    ...mockMergeRequestDetail,
    mr: {
      ...mockMergeRequestDetail.mr,
      mrTitle: `[Activity Enrichment Cases x${threadEntries.length}] ${mockMergeRequestDetail.mr.mrTitle}`,
    },
    reviews: threadEntries.map(({ entity, thread }) => ({
      id: thread.id,
      parentId: 0,
      mrInfoSeq: String(mockMergeRequestDetail.mr.mrInfoSeq ?? '2001'),
      userId: entity.actorId,
      userNm: entity.actorName,
      reviewText: {
        type: entity.eventCode,
        comment: entity.comment,
        position: thread.position,
        activityTemplate: entity.activityTemplate,
      },
      status: entity.status ?? 'active',
      createAt: entity.createdAt,
      updateAt: entity.createdAt,
    })),
    ui: {
      ...mockMergeRequestDetail.ui,
      threads: threadEntries.map((entry) => entry.thread),
      inlineDiffContextByThreadId,
    },
  };
};

type ActivityReplyFooterCaseEntity = {
  key: string;
  eventCode: AnyActivityEventCode;
  actorId: string;
  actorName: string;
  comment: string;
  createdAt: string;
  summaryKey: string;
  summaryValues: Record<string, string | number>;
  object: 'COMMENT' | 'DIFF_COMMENT' | 'TICKET';
  action: 'CREATED' | 'CHANGED';
  context: 'REPOSITORY' | 'PROJECT';
  detailLines?: string[];
  filePath?: string;
  newLine?: number;
  oldCode?: string;
  newCode?: string;
  replies: Array<{
    userId: string;
    userNm: string;
    comment: string;
    createdAt: string;
  }>;
};

const ACTIVITY_REPLY_FOOTER_CASE_ENTITIES: ActivityReplyFooterCaseEntity[] = [
  {
    key: 'mr-comment-thread',
    eventCode: 'COMMENT_ADDED',
    actorId: 'u-sora',
    actorName: 'Sora Choi',
    comment: 'fallback 문자열은 상수로 분리해두면 이후 리뷰 대응이 쉬워집니다.',
    createdAt: '2026-02-16T09:10:00Z',
    summaryKey: 'templates.events.COMMENT_ADDED.summary.base',
    summaryValues: {
      userLabel: 'Sora Choi',
      mrId: '!218',
    },
    object: 'COMMENT',
    action: 'CREATED',
    context: 'REPOSITORY',
    replies: [
      {
        userId: 'u-yuna',
        userNm: 'Yuna Park',
        comment: '상수 분리 반영했습니다. 이름도 조금 더 명확하게 바꿨어요.',
        createdAt: '2026-02-16T09:18:00Z',
      },
      {
        userId: 'u-minho',
        userNm: 'Minho Lee',
        comment: '확인했습니다. 같은 패턴이 남아 있는 곳은 후속으로 정리해도 될 것 같습니다.',
        createdAt: '2026-02-16T09:22:00Z',
      },
    ],
  },
  {
    key: 'diff-comment-thread',
    eventCode: 'DIFF_COMMENT_ADDED',
    actorId: 'u-minho',
    actorName: 'Minho Lee',
    comment: '이 라인에서 null guard를 먼저 처리하고 아래 표현식을 분리해 주세요.',
    createdAt: '2026-02-16T09:26:00Z',
    summaryKey: 'templates.events.DIFF_COMMENT_ADDED.summary.base',
    summaryValues: {
      userLabel: 'Minho Lee',
      commitSha: 'a81e2c7f',
    },
    object: 'DIFF_COMMENT',
    action: 'CREATED',
    context: 'REPOSITORY',
    detailLines: ['src/components/ProfileCard.tsx:42'],
    filePath: 'src/components/ProfileCard.tsx',
    newLine: 42,
    oldCode: `const profile = getProfile(user);
const name = profile.name;
return name;`,
    newCode: `const profile = getProfile(user);
if (!profile) return '-';
const name = profile.name;
return name;`,
    replies: [
      {
        userId: 'u-yuna',
        userNm: 'Yuna Park',
        comment: 'null guard 추가했고 fallback도 같이 정리했습니다.',
        createdAt: '2026-02-16T09:31:00Z',
      },
      {
        userId: 'u-sora',
        userNm: 'Sora Choi',
        comment: '코드 흐름이 훨씬 읽기 쉬워졌네요. 이 스레드는 정리해도 되겠습니다.',
        createdAt: '2026-02-16T09:36:00Z',
      },
    ],
  },
  {
    key: 'ticket-change-thread',
    eventCode: 'TICKET_CHANGED' as AnyActivityEventCode,
    actorId: 'u-yuna',
    actorName: 'Yuna Park',
    comment: '연결된 티켓 상태를 In Review로 변경하고 검토 메모를 남겼습니다.',
    createdAt: '2026-02-16T09:40:00Z',
    summaryKey: 'templates.events.TICKET_CHANGED.summary.base',
    summaryValues: {
      userLabel: 'Yuna Park',
      projectLabel: '고객 채널 고도화 (CC-101)',
      ticketLabel: '#438',
    },
    object: 'TICKET',
    action: 'CHANGED',
    context: 'PROJECT',
    detailLines: ['상태: In Review'],
    replies: [
      {
        userId: 'u-gita',
        userNm: '김신한',
        comment: 'QA 확인 끝나면 Ready for Merge로 다시 업데이트 부탁드립니다.',
        createdAt: '2026-02-16T09:46:00Z',
      },
      {
        userId: 'u-yuri',
        userNm: '김여리',
        comment: '관련 스펙 문서 링크도 같이 남겨두면 다음 리뷰어가 보기 편하겠습니다.',
        createdAt: '2026-02-16T09:52:00Z',
      },
    ],
  },
];

const createActivityReplyFooterThread = (
  entity: ActivityReplyFooterCaseEntity,
  index: number,
): {
  thread: ReviewThread;
  inlineDiffContext?: { oldCode: string; newCode: string };
} => {
  const reviewIdBase = 9800 + (index * 100);
  const rootReviewId = reviewIdBase + 1;
  const position = entity.filePath
    ? {
        positionType: 'text' as const,
        baseSha: 'activity-reply-footer-base-sha',
        startSha: 'activity-reply-footer-start-sha',
        headSha: 'activity-reply-footer-head-sha',
        oldPath: entity.filePath,
        newPath: entity.filePath,
        newLine: entity.newLine ?? 1,
      }
    : undefined;

  const rootTemplate: ReviewActivityTemplate = {
    summaryKey: entity.summaryKey,
    summaryValues: entity.summaryValues,
    detailLines: entity.detailLines,
    actor: 'USER',
    object: entity.object,
    action: entity.action,
    context: entity.context,
    hasExplicitComment: true,
  };

  const reviews = [
    {
      id: rootReviewId,
      parentId: 0,
      mrInfoSeq: String(mockMergeRequestDetail.mr.mrInfoSeq ?? '2001'),
      userId: entity.actorId,
      userNm: entity.actorName,
      reviewText: {
        type: entity.eventCode,
        comment: entity.comment,
        position,
        activityTemplate: rootTemplate,
      },
      status: 'active',
      createAt: entity.createdAt,
      updateAt: entity.createdAt,
    },
    ...entity.replies.map((reply, replyIndex) => ({
      id: rootReviewId + replyIndex + 1,
      parentId: rootReviewId,
      mrInfoSeq: String(mockMergeRequestDetail.mr.mrInfoSeq ?? '2001'),
      userId: reply.userId,
      userNm: reply.userNm,
      reviewText: {
        type: entity.eventCode,
        comment: reply.comment,
        position,
        activityTemplate: {
          actor: 'USER',
          object: entity.object,
          action: entity.action,
          context: entity.context,
          hasExplicitComment: true,
        },
      },
      status: 'active',
      createAt: reply.createdAt,
      updateAt: reply.createdAt,
    })),
  ];

  const thread: ReviewThread = {
    id: rootReviewId,
    status: 'open',
    position,
    reviews,
  };

  if (entity.oldCode && entity.newCode) {
    return {
      thread,
      inlineDiffContext: {
        oldCode: entity.oldCode,
        newCode: entity.newCode,
      },
    };
  }

  return { thread };
};

const createActivityReplyFooterAffectedCasesData = (): MergeRequestDetailData => {
  const threadEntries = ACTIVITY_REPLY_FOOTER_CASE_ENTITIES.map((entity, index) => ({
    entity,
    ...createActivityReplyFooterThread(entity, index),
  }));

  const inlineDiffContextByThreadId = threadEntries.reduce<Record<number, { oldCode: string; newCode: string }>>(
    (acc, entry) => {
      if (entry.inlineDiffContext) {
        acc[entry.thread.id] = entry.inlineDiffContext;
      }
      return acc;
    },
    {},
  );

  return {
    ...mockMergeRequestDetail,
    mr: {
      ...mockMergeRequestDetail.mr,
      mrTitle: `[Activity Reply Footer Cases x${threadEntries.length}] ${mockMergeRequestDetail.mr.mrTitle}`,
    },
    reviews: threadEntries.flatMap((entry) => entry.thread.reviews),
    ui: {
      ...mockMergeRequestDetail.ui,
      threads: threadEntries.map((entry) => entry.thread),
      inlineDiffContextByThreadId,
    },
  };
};

const createSidebarTicketLinkedMilestoneScenario = (
  linkedMilestoneSummary: NonNullable<MergeRequestDetailData['ui']['linkedMilestoneSummary']>,
): MRDetailScreenProps => ({
  data: {
    ...mockMergeRequestDetail,
    mr: {
      ...mockMergeRequestDetail.mr,
      pmsInfo: {
        issuId: 'issue-438',
        milestone: linkedMilestoneSummary.id,
      },
    } as MergeRequestDetailData['mr'],
    ui: {
      ...mockMergeRequestDetail.ui,
      linkedTicketSummary: {
        id: 'issue-438',
        label: '#438 MR 리뷰 코멘트 UX 개선',
        statusLabel: '진행 중',
      },
      linkedMilestoneSummary,
    },
  },
  actions: baseActions,
});

export const mergeRequestDetailScenarios = {
  happyPath: {
    data: mockMergeRequestDetail,
    actions: baseActions,
  },
  activitySectionEntry: {
    data: mockMergeRequestDetail,
    actions: baseActions,
    initialScrollTarget: 'activity' as const,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  changesSelected: {
    data: mockMergeRequestDetail,
    actions: baseActions,
    activeTab: 'changes',
  },
  error: {
    data: mockMergeRequestDetail,
    actions: createScenarioActions(baseActions, {
      onAddComment: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to add comment',
      }),
      onUpdateComment: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to update comment',
      }),
      onResolveThread: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to resolve thread',
      }),
    }),
  },
  slowNetwork: {
    data: mockMergeRequestDetail,
    actions: createScenarioActions(baseActions, {
      onAddComment: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onUpdateComment: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onResolveThread: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
  mergeable: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        approvalSummary: {
          required: 2,
          approved: 2,
        },
      },
    },
    actions: baseActions,
  },
  mergeableWithoutApprovers: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        reviewerId: '',
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        approvalSummary: {
          required: 0,
          approved: 0,
        },
      },
    },
    actions: baseActions,
  },
  testTargetBlocked: {
    data: createTestTargetScenarioData(),
    actions: baseActions,
  },
  testTargetReady: {
    data: createTestTargetScenarioData({
      ui: {
        ...mockMergeRequestDetail.ui,
        canCurrentUserMerge: true,
        approvalSummary: {
          required: 2,
          approved: 2,
          processing: 0,
        },
        approverInfo: {
          type: 'target',
          process: {
            total: 2,
            processing: 0,
          },
          mrApproveUsers: [
            {
              userId: '19102143',
              userNm: '홍인택',
              reviewId: '15',
              status: true,
            },
            {
              userId: '20200080',
              userNm: '김여리',
              reviewId: '16',
              status: true,
            },
          ],
        },
        testApproveStatus: {
          ecams: true,
          rinoSec: true,
          itbpi: true,
        },
      },
    }),
    actions: baseActions,
  },
  testTargetMerged: {
    data: createTestTargetScenarioData({
      mr: {
        ...mockMergeRequestDetail.mr,
        targetBranchNm: 'test',
        mrStatus: 'merged',
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        canCurrentUserMerge: true,
        approvalSummary: {
          required: 2,
          approved: 2,
          processing: 0,
        },
        approverInfo: {
          type: 'target',
          process: {
            total: 2,
            processing: 0,
          },
          mrApproveUsers: [
            {
              userId: '19102143',
              userNm: '홍인택',
              reviewId: '15',
              status: true,
            },
            {
              userId: '20200080',
              userNm: '김여리',
              reviewId: '16',
              status: true,
            },
          ],
        },
        testApproveStatus: {
          ecams: true,
          rinoSec: true,
          itbpi: true,
        },
      },
    }),
    actions: baseActions,
  },
  authorSettingsVisible: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        currentUserCandidateIds: ['yuna'],
      },
    },
    actions: baseActions,
  },
  ticketLinkedSummary: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        pmsInfo: {
          issuId: 'issue-438',
          milestone: 'milestone-sprint-12',
        },
      } as MergeRequestDetailData['mr'],
    },
    actions: baseActions,
  },
  sidebarTicketUnlinked: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        pmsInfo: undefined,
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        linkedTicketSummary: undefined,
        linkedMilestoneSummary: undefined,
      },
    },
    actions: baseActions,
  },
  sidebarTicketLinkedNoMilestone: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        pmsInfo: {
          issuId: 'issue-438',
        },
      } as MergeRequestDetailData['mr'],
      ui: {
        ...mockMergeRequestDetail.ui,
        linkedTicketSummary: {
          id: 'issue-438',
          label: '#438 MR 리뷰 코멘트 UX 개선',
          statusLabel: '진행 전',
        },
        linkedMilestoneSummary: undefined,
      },
    },
    actions: baseActions,
  },
  sidebarTicketLinkedWithMilestone: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        pmsInfo: {
          issuId: 'issue-438',
          milestone: '11',
        },
      } as MergeRequestDetailData['mr'],
      ui: {
        ...mockMergeRequestDetail.ui,
        linkedTicketSummary: {
          id: 'issue-438',
          label: '#438 MR 리뷰 코멘트 UX 개선',
          statusLabel: '진행 중',
        },
        linkedMilestoneSummary: {
          id: '11',
          name: 'Sprint 12',
          status: 'in_progress',
          progressPercent: 68,
          startDate: '2026-02-01',
          endDate: '2026-02-20',
          overdueDays: 3,
        },
      },
    },
    actions: baseActions,
  },
  sidebarTicketLinkedMilestoneExpired: createSidebarTicketLinkedMilestoneScenario({
    id: '11',
    name: 'Sprint 12',
    status: 'expired',
    progressPercent: 40,
    startDate: '2026-02-01',
    endDate: '2026-02-20',
    overdueDays: 3,
  }),
  sidebarTicketLinkedMilestoneCompleted: createSidebarTicketLinkedMilestoneScenario({
    id: '11',
    name: 'Sprint 12',
    status: 'completed',
    progressPercent: 100,
    startDate: '2026-04-01',
    endDate: '2026-04-30',
  }),
  sidebarTicketLinkedMilestoneInProgress: createSidebarTicketLinkedMilestoneScenario({
    id: '11',
    name: 'Sprint 12',
    status: 'in_progress',
    progressPercent: 68,
    startDate: '2026-04-01',
    endDate: '2026-04-30',
  }),
  sidebarTicketLinkedMilestoneNotStarted: createSidebarTicketLinkedMilestoneScenario({
    id: '11',
    name: 'Sprint 12',
    status: 'not_started',
    progressPercent: 0,
    startDate: '2026-04-01',
    endDate: '2026-04-30',
  }),
  sidebarEditMode: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        pmsInfo: {
          issuId: 'issue-438',
          milestone: '11',
        },
      } as MergeRequestDetailData['mr'],
      ui: {
        ...mockMergeRequestDetail.ui,
        mergeOptions: {
          deleteSourceBranchAfterMerge: false,
          squashCommits: false,
        },
        currentUserCandidateIds: ['yuna'],
        linkedTicketSummary: {
          id: 'issue-438',
          label: '#438 MR 리뷰 코멘트 UX 개선',
          statusLabel: '진행 중',
        },
        linkedMilestoneSummary: {
          id: '11',
          name: 'Sprint 12',
          status: 'in_progress',
          progressPercent: 68,
          startDate: '2026-02-01',
          endDate: '2026-02-20',
          overdueDays: 3,
        },
      },
    },
    actions: baseActions,
    initialIsEditing: true,
  },
  editDirtyLeaveConfirm: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        pmsInfo: {
          issuId: 'issue-438',
          milestone: '11',
        },
      } as MergeRequestDetailData['mr'],
      ui: {
        ...mockMergeRequestDetail.ui,
        mergeOptions: {
          deleteSourceBranchAfterMerge: false,
          squashCommits: false,
        },
        currentUserCandidateIds: ['yuna'],
        linkedTicketSummary: {
          id: 'issue-438',
          label: '#438 MR 리뷰 코멘트 UX 개선',
          statusLabel: '진행 중',
        },
        linkedMilestoneSummary: {
          id: '11',
          name: 'Sprint 12',
          status: 'in_progress',
          progressPercent: 68,
          startDate: '2026-02-01',
          endDate: '2026-02-20',
          overdueDays: 3,
        },
      },
    },
    actions: baseActions,
    initialIsEditing: true,
  },
  descriptionLimitEditing: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        mrDesc: overLimitDescription,
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        currentUserCandidateIds: ['yuna'],
      },
    },
    actions: baseActions,
    initialIsEditing: true,
  },
  securityApprovePassed: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        pluginSettings: {
          rinoSec: true,
        },
        securitySummary: {
          status: true,
          severityCounts: {
            critical: 0,
            veryHigh: 3,
            high: 5,
            medium: 3,
            low: 0,
            veryLow: 0,
          },
          scanCompletedAt: '2026-02-27T05:14:14Z',
        },
      },
    },
    actions: baseActions,
  },
  securityApproveFailed: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        pluginSettings: {
          rinoSec: true,
        },
        securitySummary: {
          status: true,
          severityCounts: {
            critical: 0,
            veryHigh: 3,
            high: 5,
            medium: 3,
            low: 0,
            veryLow: 0,
          },
          scanCompletedAt: '2026-02-27T05:14:14Z',
        },
      },
    },
    actions: baseActions,
  },
  securityPending: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        pluginSettings: {
          rinoSec: true,
        },
        securitySummary: {
          status: false,
          severityCounts: {
            critical: 0,
            veryHigh: 0,
            high: 0,
            medium: 0,
            low: 0,
            veryLow: 0,
          },
        },
      },
    },
    actions: baseActions,
  },
  securityNoScan: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        securitySummary: undefined,
      },
    },
    actions: baseActions,
  },
  securityMultiSecList: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        pluginSettings: {
          rinoSec: true,
        },
        securitySummary: {
          status: true,
          severityCounts: {
            critical: 0,
            veryHigh: 3,
            high: 5,
            medium: 3,
            low: 0,
            veryLow: 0,
          },
          scanCompletedAt: '2026-02-27T05:14:14Z',
        },
      },
    },
    actions: baseActions,
  },
  devAllMembersAuthorCanApprove: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        reviewerId: '',
        targetBranchNm: 'develop',
        mrRequesterId: 'yuna',
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        approvalSummary: {
          required: 1,
          approved: 0,
          processing: 0,
        },
        approverInfo: {
          type: 'target',
          process: {
            total: 1,
            processing: 0,
          },
          mrApproveUsers: [],
        },
        currentUserCandidateIds: ['yuna'],
        currentUserProjectRoleCode: 'DEV1',
        requesterProjectRoleCode: 'DEV1',
        approvalScope: 'allMembers' as const,
        canCurrentUserApprove: true,
        hasCurrentUserApproved: false,
        reviewers: [],
        rejectedApprovalEntries: [],
      },
    },
    actions: baseActions,
  },
  devAllMembersNoPermission: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        reviewerId: '',
        targetBranchNm: 'develop',
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        approvalSummary: {
          required: 1,
          approved: 0,
          processing: 0,
        },
        approverInfo: {
          type: 'target',
          process: {
            total: 1,
            processing: 0,
          },
          mrApproveUsers: [],
        },
        currentUserCandidateIds: ['outsider'],
        currentUserProjectRoleCode: undefined,
        requesterProjectRoleCode: 'DEV1',
        approvalScope: 'allMembers' as const,
        canCurrentUserApprove: false,
        hasCurrentUserApproved: false,
        reviewers: [],
        rejectedApprovalEntries: [],
      },
    },
    actions: baseActions,
  },
  assignedApproverCanApprove: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        currentUserCandidateIds: ['20200080'],
        currentUserProjectRoleCode: 'DEV1',
        requesterProjectRoleCode: 'DEV1',
        approvalScope: 'assignedApprovers' as const,
        canCurrentUserApprove: true,
        hasCurrentUserApproved: false,
        rejectedApprovalEntries: [],
      },
    },
    actions: baseActions,
  },
  assignedApproverCannotApprove: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        currentUserCandidateIds: ['outsider'],
        currentUserProjectRoleCode: 'DEV1',
        requesterProjectRoleCode: 'DEV1',
        approvalScope: 'assignedApprovers' as const,
        canCurrentUserApprove: false,
        hasCurrentUserApproved: false,
        rejectedApprovalEntries: [],
      },
    },
    actions: baseActions,
  },
  approvedBeforeMergeMine: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        approvalSummary: {
          required: 2,
          approved: 2,
          processing: 0,
        },
        approverInfo: {
          type: 'target',
          process: {
            total: 2,
            processing: 0,
          },
          mrApproveUsers: [
            {
              userId: '19102143',
              userNm: '홍인택',
              reviewId: '15',
              status: true,
            },
            {
              userId: '20200080',
              userNm: '김여리',
              reviewId: '15',
              status: true,
            },
          ],
        },
        currentUserCandidateIds: ['20200080'],
        currentUserProjectRoleCode: 'DEV1',
        requesterProjectRoleCode: 'DEV1',
        approvalScope: 'assignedApprovers' as const,
        canCurrentUserApprove: true,
        hasCurrentUserApproved: true,
        rejectedApprovalEntries: [],
      },
    },
    actions: baseActions,
  },
  approvedBeforeMergeOtherUser: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        approvalSummary: {
          required: 2,
          approved: 2,
          processing: 0,
        },
        approverInfo: {
          type: 'target',
          process: {
            total: 2,
            processing: 0,
          },
          mrApproveUsers: [
            {
              userId: '19102143',
              userNm: '홍인택',
              reviewId: '15',
              status: true,
            },
            {
              userId: '20200080',
              userNm: '김여리',
              reviewId: '15',
              status: true,
            },
          ],
        },
        currentUserCandidateIds: ['outsider'],
        currentUserProjectRoleCode: 'DEV1',
        requesterProjectRoleCode: 'DEV1',
        approvalScope: 'assignedApprovers' as const,
        canCurrentUserApprove: false,
        hasCurrentUserApproved: false,
        rejectedApprovalEntries: [],
      },
    },
    actions: baseActions,
  },
  approvedAfterMerge: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        mrStatus: 'merged',
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        approvalSummary: {
          required: 2,
          approved: 2,
          processing: 0,
        },
        approverInfo: {
          type: 'target',
          process: {
            total: 2,
            processing: 0,
          },
          mrApproveUsers: [
            {
              userId: '19102143',
              userNm: '홍인택',
              reviewId: '15',
              status: true,
            },
            {
              userId: '20200080',
              userNm: '김여리',
              reviewId: '15',
              status: true,
            },
          ],
        },
        currentUserCandidateIds: ['20200080'],
        currentUserProjectRoleCode: 'DEV1',
        requesterProjectRoleCode: 'DEV1',
        approvalScope: 'assignedApprovers' as const,
        canCurrentUserApprove: true,
        hasCurrentUserApproved: true,
        rejectedApprovalEntries: [],
      },
    },
    actions: baseActions,
  },
  rejectedSingleApprover: {
    data: (() => {
      const rejectThread = createApprovalActivityThread({
        threadId: 9101,
        reviewId: 9101,
        userId: '20200080',
        userNm: '김여리',
        eventCode: 'MR_APPROVAL_REJECT',
        comment: '테스트 결과를 먼저 확인해 주세요.',
        createdAt: '2026-02-13T10:21:00Z',
      });
      return {
        ...mockMergeRequestDetail,
        mr: {
          ...mockMergeRequestDetail.mr,
          approveStatus: 'R1',
          reviewerId: '20200080',
          reviewerComment: '테스트 결과를 먼저 확인해 주세요.',
        },
        ui: {
          ...mockMergeRequestDetail.ui,
          currentUserCandidateIds: ['outsider'],
          currentUserProjectRoleCode: 'DEV1',
          requesterProjectRoleCode: 'DEV1',
          approvalScope: 'assignedApprovers' as const,
          canCurrentUserApprove: false,
          hasCurrentUserApproved: false,
          threads: [rejectThread, ...mockMergeRequestDetail.ui.threads],
        },
      };
    })(),
    actions: baseActions,
  },
  rejectedMultipleApprovers: {
    data: (() => {
      const firstRejectThread = createApprovalActivityThread({
        threadId: 9201,
        reviewId: 9201,
        userId: '19102143',
        userNm: '홍인택',
        eventCode: 'MR_APPROVAL_REJECT',
        comment: '보안 점검 결과 반영이 필요합니다.',
        createdAt: '2026-02-13T10:18:00Z',
      });
      const secondRejectThread = createApprovalActivityThread({
        threadId: 9202,
        reviewId: 9202,
        userId: '20200080',
        userNm: '김여리',
        eventCode: 'MR_APPROVAL_REJECT',
        comment: '배포 체크리스트 누락이 있습니다.',
        createdAt: '2026-02-13T10:21:00Z',
      });
      return {
        ...mockMergeRequestDetail,
        mr: {
          ...mockMergeRequestDetail.mr,
          approveStatus: 'R2',
          reviewerId: '20200080',
          reviewerComment: '배포 체크리스트 누락이 있습니다.',
        },
        ui: {
          ...mockMergeRequestDetail.ui,
          currentUserCandidateIds: ['outsider'],
          currentUserProjectRoleCode: 'DEV1',
          requesterProjectRoleCode: 'DEV1',
          approvalScope: 'assignedApprovers' as const,
          canCurrentUserApprove: false,
          hasCurrentUserApproved: false,
          threads: [secondRejectThread, firstRejectThread, ...mockMergeRequestDetail.ui.threads],
        },
      };
    })(),
    actions: baseActions,
  },
  approvalMixedStates: {
    data: (() => {
      const rejectThread = createApprovalActivityThread({
        threadId: 9301,
        reviewId: 9301,
        userId: 'approver-rejected',
        userNm: '오하나',
        eventCode: 'MR_APPROVAL_REJECT',
        comment: '배포 체크리스트 보완 후 다시 확인해 주세요.',
        createdAt: '2026-02-13T10:21:00Z',
      });

      return {
        ...mockMergeRequestDetail,
        mr: {
          ...mockMergeRequestDetail.mr,
          approveStatus: 'R1',
          reviewerId: 'approver-rejected',
          reviewerComment: '배포 체크리스트 보완 후 다시 확인해 주세요.',
        },
        ui: {
          ...mockMergeRequestDetail.ui,
          approvalSummary: {
            required: 3,
            approved: 1,
            processing: 2,
          },
          approverInfo: {
            type: 'target',
            process: {
              total: 3,
              processing: 2,
            },
            mrApproveUsers: [
              {
                userId: 'approver-approved',
                userNm: '김승인',
                reviewId: '31',
                status: true,
              },
              {
                userId: 'approver-rejected',
                userNm: '오하나',
                reviewId: '32',
                status: false,
              },
              {
                userId: 'approver-pending',
                userNm: '박대기',
                reviewId: '33',
                status: false,
              },
            ],
          },
          reviewers: [
            {
              id: 'approver-approved',
              name: '김승인',
              username: 'approver-approved',
              avatarUrl: 'https://i.pravatar.cc/72?img=12',
              userRoleCode: 'DEV1',
            },
            {
              id: 'approver-rejected',
              name: '오하나',
              username: 'approver-rejected',
              avatarUrl: 'https://i.pravatar.cc/72?img=24',
              userRoleCode: 'DEV1',
            },
            {
              id: 'approver-pending',
              name: '박대기',
              username: 'approver-pending',
              avatarUrl: 'https://i.pravatar.cc/72?img=8',
              userRoleCode: 'DEV1',
            },
          ],
          currentUserCandidateIds: ['outsider'],
          currentUserProjectRoleCode: 'DEV1',
          requesterProjectRoleCode: 'DEV1',
          approvalScope: 'assignedApprovers' as const,
          canCurrentUserApprove: false,
          hasCurrentUserApproved: false,
          threads: [rejectThread, ...mockMergeRequestDetail.ui.threads],
        },
      };
    })(),
    actions: baseActions,
  },
  closedNoApprovalActions: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        mrStatus: 'closed',
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        // 회귀 확인용: reviewer 권한이 true여도 closed 상태에서는
        // 승인/반려 액션이 노출되면 안 된다.
        canCurrentUserApprove: true,
      },
    },
    actions: baseActions,
  },
  closedTestTargetNoMergePanel: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        mrStatus: 'closed',
        targetBranchNm: 'test',
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        canCurrentUserApprove: true,
      },
    },
    actions: baseActions,
  },
  mergedNoApprovalActions: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        mrStatus: 'merged',
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        // 회귀 확인용: reviewer 권한이 true여도 merged 상태에서는
        // 승인/반려 액션이 노출되면 안 된다.
        canCurrentUserApprove: true,
      },
    },
    actions: baseActions,
  },
  rebaseRequired: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        rebase: true,
        rebaseInProgress: false,
      },
    },
    actions: createScenarioActions(baseActions, {
      onRebase: withNetworkSim(async () => {}, { delayMs: 800 }),
    }),
  },
  rebaseRequiredLocal: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        rebase: true,
        rebaseInProgress: false,
        mergeError: 'Rebase failed. Please rebase locally',
      },
    },
    actions: createScenarioActions(baseActions, {
      onRebase: withNetworkSim(async () => {}, { delayMs: 800 }),
    }),
  },
  rebaseInProgress: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        rebase: false,
        rebaseInProgress: true,
      },
    },
    actions: baseActions,
  },
  rebaseBlockedByConflict: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        rebase: true,
        rebaseInProgress: false,
        mergeStatus: 'cannot_be_merged',
        hasConflicts: true,
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        sourceBranchHeadSha: 'source-sha-a',
        targetBranchHeadSha: 'target-sha-b',
      },
    },
    actions: baseActions,
  },
  conflictWithoutChanges: {
    data: {
      ...mockMergeRequestDetail,
      mr: {
        ...mockMergeRequestDetail.mr,
        rebase: true,
        rebaseInProgress: false,
        mergeStatus: 'cannot_be_merged',
        hasConflicts: true,
      },
      ui: {
        ...mockMergeRequestDetail.ui,
        sourceBranchHeadSha: 'same-sha',
        targetBranchHeadSha: 'same-sha',
      },
    },
    actions: baseActions,
  },
  // TODO(activity-temporary-storybook): demo scenarios below are temporary.
  // They should be replaced by API-backed scenarios when activity API is implemented.
  activityDemoMrCreated: {
    data: createActivityDemoData('mrCreated'),
    actions: baseActions,
  },
  activityDemoMrApproval: {
    data: createActivityDemoData('mrApproval'),
    actions: baseActions,
  },
  activityDemoCommitsPushed: {
    data: createActivityDemoData('commitsPushed'),
    actions: baseActions,
  },
  activityDemoCommentAdded: {
    data: createActivityDemoData('commentEditedFinal'),
    actions: baseActions,
  },
  activityDemoLongMarkdown: {
    data: createActivityDemoData('commentLongMarkdown'),
    actions: baseActions,
  },
  activityDemoDiffCommentAdded: {
    data: createActivityDemoData('diffCommentAddedV1'),
    actions: baseActions,
  },
  activityDemoDiffCommentResolved: {
    data: createActivityDemoData('diffCommentResolvedFinal'),
    actions: baseActions,
  },
  activityDemoPipelineFailed: {
    data: createActivityDemoData('pipelineFailed'),
    actions: baseActions,
  },
  activityDemoSecurityFound: {
    data: createActivityDemoData('securityFoundFinal'),
    actions: baseActions,
  },
  activityDemoRebaseRequired: {
    data: createActivityDemoData('rebaseRequired'),
    actions: baseActions,
  },
  activityDemoConflictDetected: {
    data: createActivityDemoData('conflictDetected'),
    actions: baseActions,
  },
  activityDemoThreadList: {
    data: createActivityDemoThreadListData(),
    actions: baseActions,
  },
  activityReplyFooterAffectedCases: {
    data: createActivityReplyFooterAffectedCasesData(),
    actions: baseActions,
    initialScrollTarget: 'activity' as const,
  },
  activityEnrichmentCommitsPushed: {
    data: createActivityEnrichmentDemoData('enrichCommitsPushed'),
    actions: baseActions,
  },
  activityEnrichmentPipelineStarted: {
    data: createActivityEnrichmentDemoData('enrichPipelineStarted'),
    actions: baseActions,
  },
  activityEnrichmentPipelineFailed: {
    data: createActivityEnrichmentDemoData('enrichPipelineFailed'),
    actions: baseActions,
  },
  activityEnrichmentSecurityFound: {
    data: createActivityEnrichmentDemoData('enrichSecurityFound'),
    actions: baseActions,
  },
  activityEnrichmentDiffCommentResolved: {
    data: createActivityEnrichmentDemoData('enrichDiffCommentResolved'),
    actions: baseActions,
  },
  activityEnrichmentThreadList: {
    data: createActivityEnrichmentThreadListData(),
    actions: baseActions,
  },
  activityGapMeasurement: {
    data: {
      ...mockMergeRequestDetail,
      ui: {
        ...mockMergeRequestDetail.ui,
        threads: activityRenderTypeCase2eMrCommentThreads,
        inlineDiffContextByThreadId: {},
      },
    },
    actions: baseActions,
  },
} satisfies Record<string, Partial<MRDetailScreenProps>>;
