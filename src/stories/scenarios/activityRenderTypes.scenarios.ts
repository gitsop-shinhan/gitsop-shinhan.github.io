import type { ReviewThread } from '@/types/review';

const activityStoryAvatarDataUrl = 'data:image/svg+xml;utf8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22%3E%3Cdefs%3E%3ClinearGradient id=%22g%22 x1=%220%25%22 y1=%220%25%22 x2=%22100%25%22 y2=%22100%25%22%3E%3Cstop offset=%220%25%22 stop-color=%22%23b8c7ff%22/%3E%3Cstop offset=%22100%25%22 stop-color=%22%235f8dff%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=%2224%22 height=%2224%22 rx=%2212%22 fill=%22url(%23g)%22/%3E%3Ccircle cx=%2212%22 cy=%229%22 r=%225%22 fill=%22%23fff%22 fill-opacity=%220.92%22/%3E%3Cpath d=%22M5 21c1.7-3.8 4.2-5.7 7-5.7S17.3 17.2 19 21%22 fill=%22%23fff%22 fill-opacity=%220.92%22/%3E%3C/svg%3E';

export const activityRenderTypeCase1aThreads: ReviewThread[] = [
  {
    id: 901,
    status: 'open',
    reviews: [
      {
        id: 901,
        parentId: 0,
        mrInfoSeq: '320',
        userId: 'system',
        userNm: 'System',
        reviewText: {
          type: 'MR_CREATED',
          comment: 'MR !320 이 생성되었습니다.',
          activityTemplate: {
            actor: 'USER',
            object: 'MR',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'eventTemplates.MR_CREATED.summary',
            summaryValues: {
              userLabel: 'System',
              mrId: '!320',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-11T01:10:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase1bMrApprovalThreads: ReviewThread[] = [
  {
    id: 904,
    status: 'open',
    reviews: [
      {
        id: 904,
        parentId: 0,
        mrInfoSeq: '323',
        userId: 'system',
        userNm: 'System',
        reviewText: {
          type: 'MR_APPROVAL',
          comment: 'MR !323을 승인했습니다.',
          activityTemplate: {
            actor: 'SYSTEM',
            object: 'MR',
            action: 'APPROVED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.MR_APPROVAL.summary',
            summaryValues: {
              userLabel: 'System',
              repositoryLabel: 'acme/payments/api',
              mrId: '!323',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-10T22:40:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase1bPipelineFailedThreads: ReviewThread[] = [
  {
    id: 913,
    status: 'open',
    reviews: [
      {
        id: 913,
        parentId: 0,
        mrInfoSeq: '331',
        userId: 'system',
        userNm: 'System',
        reviewText: {
          type: 'PIPELINE_FAILED',
          comment: '[PIPELINE_FAILED] Pipeline #482가 실패했습니다.',
          activityTemplate: {
            actor: 'SYSTEM',
            object: 'PIPELINE',
            action: 'FAILED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.PIPELINE_FAILED.summary',
            summaryValues: {
              userLabel: 'System',
              repositoryLabel: 'acme/payments/api',
              pipelineLabel: '#482',
            },
            detailLines: ['failed job: test', 'branch release/2026.03'],
            projectId: 101,
          },
        },
        createAt: '2026-03-10T21:40:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase1cAiCodeReviewThreads: ReviewThread[] = [
  {
    id: 914,
    status: 'open',
    reviews: [
      {
        id: 914,
        parentId: 0,
        mrInfoSeq: '332',
        userId: 'ai.bot',
        userNm: 'AI Review Bot',
        reviewText: {
          type: ' comment_added ',
          comment: 'AI 코드 리뷰 결과로 null guard와 네이밍 정리를 요청했습니다.',
          activityTemplate: {
            actor: ' Tech AI ',
            object: ' COMMENT ',
            action: ' CREATED ',
            context: ' REPOSITORY ',
            summaryKey: 'dashboardEventTemplates.AI_CODE_REVIEW.summary',
            summaryValues: {
              userLabel: 'AI Review Bot',
              repositoryLabel: 'acme/payments/api',
            },
            detailLines: ['review mode: ai-assisted', 'focus: readability'],
            projectId: 101,
          },
        },
        createAt: '2026-03-10T20:40:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2aThreads: ReviewThread[] = [
  {
    id: 905,
    status: 'open',
    reviews: [
      {
        id: 905,
        parentId: 0,
        mrInfoSeq: '324',
        userId: 'haejin.kim',
        userNm: '김해진',
        reviewText: {
          type: 'COMMITS_PUSHED',
          comment: 'feature/activity-case 브랜치에 최신 커밋을 푸시했습니다.',
          activityTemplate: {
            actor: 'USER',
            object: 'BRANCH',
            action: 'PUSHED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.COMMITS_PUSHED.summary',
            summaryValues: {
              userLabel: '김해진',
              repositoryLabel: 'acme/payments/api',
              mrId: '!324',
              branchLabel: 'feature/activity-case',
              commitSha: 'a81e2c7f',
              commitMessage: 'feat: align activity cases',
            },
            detailLines: ['src/components/Activity.tsx:42'],
            projectId: 101,
            branchName: 'feature/activity-case',
          },
        },
        createAt: '2026-03-11T02:10:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2bThreads: ReviewThread[] = [
  {
    id: 906,
    status: 'open',
    reviews: [
      {
        id: 906,
        parentId: 0,
        mrInfoSeq: '325',
        userId: 'haejin.kim',
        userNm: '김해진',
        reviewText: {
          type: 'PIPELINE_STARTED',
          comment: 'Pipeline #482를 다시 실행했습니다.',
          activityTemplate: {
            actor: 'USER',
            object: 'PIPELINE',
            action: 'STARTED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.PIPELINE_STARTED.summary',
            summaryValues: {
              userLabel: '김해진',
              repositoryLabel: 'acme/payments/api',
              mrId: '!325',
              pipelineLabel: '#482',
            },
            detailLines: ['재실행 전 환경 변수 동기화 완료'],
            projectId: 101,
          },
        },
        createAt: '2026-03-11T03:10:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2cThreads: ReviewThread[] = [
  {
    id: 903,
    status: 'open',
    reviews: [
      {
        id: 903,
        parentId: 0,
        mrInfoSeq: '322',
        userId: 'security.bot',
        userNm: '지키리노',
        reviewText: {
          type: 'SECURITY_FOUND',
          comment: 'critical 1개, medium 2개',
          activityTemplate: {
            actor: 'RINOBOT',
            object: 'SECURITY',
            action: 'DETECTED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.SECURITY_FOUND.summary',
            summaryValues: {
              userLabel: '지키리노',
              repositoryLabel: 'acme/payments/api',
              mrId: '!322',
              securityLink: '!322',
              branchLabel: 'release/2026.03',
              securitySummary: 'critical 1개, medium 2개',
            },
            detailLines: ['branch release/2026.03', 'critical 1개, medium 2개'],
            projectId: 101,
            branchName: 'release/2026.03',
          },
        },
        createAt: '2026-03-10T23:40:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2dTicketThreads: ReviewThread[] = [
  {
    id: 911,
    status: 'open',
    reviews: [
      {
        id: 911,
        parentId: 0,
        mrInfoSeq: '329',
        userId: 'haejin.kim',
        userNm: '김해진',
        reviewText: {
          type: 'TICKET_CHANGED',
          comment: '티켓 상태를 In Review로 변경했습니다.',
          activityTemplate: {
            actor: 'USER',
            object: 'TICKET',
            action: 'CHANGED',
            context: 'PROJECT',
            summaryKey: 'dashboardEventTemplates.TICKET_CHANGED.summary',
            summaryValues: {
              userLabel: '김해진',
              projectLabel: '결제 플랫폼 고도화',
              ticketLabel: 'PAY-142',
            },
            detailLines: ['우선순위: High', '담당자: Minho Lee'],
            projectId: 101,
          },
        },
        createAt: '2026-03-11T03:40:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2eMrCommentThreads: ReviewThread[] = [
  {
    id: 907,
    status: 'open',
    reviews: [
      {
        id: 907,
        parentId: 0,
        mrInfoSeq: '326',
        userId: 'haejin.kim',
        userNm: '김해진',
        reviewText: {
          type: 'COMMENT_ADDED',
          comment: '쿼리 실행 계획까지 MR 설명에 포함해 주세요.',
          activityTemplate: {
            actor: 'USER',
            object: 'COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.COMMENT_ADDED.summary',
            summaryValues: {
              userLabel: '김해진',
              repositoryLabel: 'acme/payments/api',
              mrId: '!326',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-11T04:10:00Z',
      },
      {
        id: 908,
        parentId: 907,
        mrInfoSeq: '326',
        userId: 'minho.lee',
        userNm: 'Minho Lee',
        reviewText: {
          type: 'COMMENT_ADDED',
          comment: '좋습니다. 실행 계획 첨부 후 다시 확인하겠습니다.',
          activityTemplate: {
            actor: 'USER',
            object: 'COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.COMMENT_ADDED.summary',
            summaryValues: {
              userLabel: 'Minho Lee',
              repositoryLabel: 'acme/payments/api',
              mrId: '!326',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-11T04:30:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2eDiffCommentThreads: ReviewThread[] = [
  {
    id: 909,
    status: 'open',
    position: {
      positionType: 'text',
      baseSha: 'base-sha',
      startSha: 'start-sha',
      headSha: 'head-sha',
      oldPath: 'src/components/Activity.tsx',
      newPath: 'src/components/Activity.tsx',
      newLine: 42,
    },
    reviews: [
      {
        id: 909,
        parentId: 0,
        mrInfoSeq: '327',
        userId: 'haejin.kim',
        userNm: '김해진',
        reviewText: {
          type: 'DIFF_COMMENT_ADDED',
          comment: '이 라인에서 null guard를 한 번 더 걸어 주세요.',
          position: {
            positionType: 'text',
            baseSha: 'base-sha',
            startSha: 'start-sha',
            headSha: 'head-sha',
            oldPath: 'src/components/Activity.tsx',
            newPath: 'src/components/Activity.tsx',
            newLine: 42,
          },
          activityTemplate: {
            actor: 'USER',
            object: 'DIFF_COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.DIFF_COMMENT_ADDED.summary',
            summaryValues: {
              userLabel: '김해진',
              repositoryLabel: 'acme/payments/api',
              mrId: '!327',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-11T05:10:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2eDiffCommentInlineDiffContextByThreadId = {
  909: {
    oldCode: 'const activity = items[index];\nreturn activity.summary;',
    newCode: 'const activity = items[index];\nif (!activity) return null;\nreturn activity.summary;',
  },
} as const;

export const activityRenderTypeCase2eLongMarkdownCollapsedThreads: ReviewThread[] = [
  {
    id: 910,
    status: 'open',
    reviews: [
      {
        id: 910,
        parentId: 0,
        mrInfoSeq: '328',
        userId: 'minho.lee',
        userNm: 'Minho Lee',
        reviewText: {
          type: 'COMMENT_ADDED',
          comment: `검토 결과를 정리했습니다.

1. Include the full database query in the merge request description.
2. Include the query execution plan.
3. Request a database review.
4. Move the fallback string into i18n.
5. Add a null guard before mapping.
6. Split the render path into smaller helpers.
7. Re-run the pipeline after the schema change.
8. Verify the migration rollback path.
9. Attach screenshots for the empty state.
10. Add monitoring notes for rollout.
11. Confirm accessibility contrast on badges.
12. Document the changed API contract.
13. Validate cache invalidation after publish.
14. Share release notes with reviewers.
15. Re-check the security findings after merge.`,
          activityTemplate: {
            actor: 'USER',
            object: 'COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.COMMENT_ADDED.summary',
            summaryValues: {
              userLabel: 'Minho Lee',
              repositoryLabel: 'acme/payments/api',
              mrId: '!328',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-11T06:10:00Z',
      },
      {
        id: 915,
        parentId: 910,
        mrInfoSeq: '328',
        userId: 'haejin.kim',
        userNm: '김해진',
        reviewText: {
          type: 'COMMENT_ADDED',
          comment: '확인했습니다. 우선순위 순서대로 반영하겠습니다.',
          activityTemplate: {
            actor: 'USER',
            object: 'COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.COMMENT_ADDED.summary',
            summaryValues: {
              userLabel: '김해진',
              repositoryLabel: 'acme/payments/api',
              mrId: '!328',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-11T06:24:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2eThreads: ReviewThread[] = [
  {
    id: 912,
    status: 'open',
    reviews: [
      {
        id: 912,
        parentId: 0,
        mrInfoSeq: '330',
        userId: 'haejin.kim',
        userNm: '김해진',
        reviewText: {
          type: 'COMMENT_ADDED',
          comment: '문서화 체크리스트까지 같이 확인 부탁드립니다.',
          activityTemplate: {
            actor: 'USER',
            object: 'COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.COMMENT_ADDED.summary',
            summaryValues: {
              userLabel: '김해진',
              repositoryLabel: 'acme/payments/api',
              mrId: '!330',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-11T04:50:00Z',
      },
    ],
  },
];

export const activityRenderTypeCase2eMultiReplyCollapsedThreads: ReviewThread[] = [
  {
    id: 916,
    status: 'open',
    position: {
      positionType: 'text',
      baseSha: 'base-sha',
      startSha: 'start-sha',
      headSha: 'head-sha',
      oldPath: 'file1.md',
      newPath: 'file1.md',
      oldLine: 1,
      newLine: 1,
    },
    reviews: [
      {
        id: 916,
        parentId: 0,
        mrInfoSeq: '331',
        userId: 'kim.shinhan',
        userNm: '김신한',
        userProfiles: activityStoryAvatarDataUrl,
        reviewText: {
          type: 'DIFF_COMMENT_ADDED',
          comment: `Markdown area

1. Include the full database query in the merge request description (including scopes, pagination, and limits)
2. Include the query execution plan
3. Request a database review`,
          position: {
            positionType: 'text',
            baseSha: 'base-sha',
            startSha: 'start-sha',
            headSha: 'head-sha',
            oldPath: 'file1.md',
            newPath: 'file1.md',
            oldLine: 1,
            newLine: 1,
          },
          activityTemplate: {
            actor: 'USER',
            object: 'DIFF_COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.DIFF_COMMENT_ADDED.summary',
            summaryValues: {
              userLabel: '김신한',
              repositoryLabel: 'acme/payments/api',
              commitSha: '7e14d754',
            },
            projectId: 101,
          },
        },
        createAt: '2026-03-11T01:10:00Z',
      },
      ...Array.from({ length: 12 }, (_, index) => ({
        id: 917 + index,
        parentId: 916,
        mrInfoSeq: '331',
        userId: `reply.user.${(index % 9) + 1}`,
        userNm: [
          'Alice Kim',
          'User A',
          'User B',
          'User C',
          'User D',
          'User E',
          'User F',
          'User G',
          'User H',
        ][index % 9],
        userProfiles: index % 9 === 0 ? activityStoryAvatarDataUrl : '',
        reviewText: {
          type: 'DIFF_COMMENT_ADDED',
          comment: index === 0
            ? `Markdown area

1. Include the full database query in the merge request description (including scopes, pagination, and limits)
2. Include the query execution plan`
            : `대댓글 ${index + 1}`,
          activityTemplate: {
            actor: 'USER',
            object: 'DIFF_COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            summaryKey: 'dashboardEventTemplates.DIFF_COMMENT_ADDED.summary',
            summaryValues: {
              userLabel: [
                'Alice Kim',
                'User A',
                'User B',
                'User C',
                'User D',
                'User E',
                'User F',
                'User G',
                'User H',
              ][index % 9],
              repositoryLabel: 'acme/payments/api',
              commitSha: 'abcdef1',
            },
            projectId: 101,
          },
        },
        createAt: `2026-03-11T01:${String(12 + index).padStart(2, '0')}:00Z`,
      })),
    ],
  },
];

export const activityRenderTypeCase2eMultiReplyCollapsedInlineDiffContextByThreadId = {
  916: {
    oldCode: `Table cell text
Table cell text
Table cell text`,
    newCode: `Table cell text
Table cell text
Table cell text`,
  },
} as const;
