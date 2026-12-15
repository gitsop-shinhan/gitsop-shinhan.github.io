import type { ReviewThread } from '@/types/review';
import type { MergeRequestDetailData } from './types';

const threads: ReviewThread[] = [
  {
    id: 301,
    status: 'open',
    position: {
      positionType: 'text',
      baseSha: 'base-sha',
      startSha: 'start-sha',
      headSha: 'head-sha',
      oldPath: 'src/components/ProfileCard.tsx',
      newPath: 'src/components/ProfileCard.tsx',
      newLine: 42,
    },
    reviews: [
      {
        id: 301,
        parentId: 0,
        mrInfoSeq: '2001',
        userId: 'minho',
        userNm: 'Minho Lee',
        userProfiles: undefined,
        reviewText: {
          type: 'text',
          comment: '이 부분에서 null guard를 추가하면 안전할 것 같아요.',
        },
        createAt: '2026-02-03T10:20:00Z',
      },
    ],
  },
  {
    id: 302,
    status: 'resolved',
    position: {
      positionType: 'text',
      baseSha: 'base-sha',
      startSha: 'start-sha',
      headSha: 'head-sha',
      oldPath: 'src/components/UserBadge.tsx',
      newPath: 'src/components/UserBadge.tsx',
      newLine: 18,
    },
    reviews: [
      {
        id: 302,
        parentId: 0,
        mrInfoSeq: '2001',
        userId: 'sora',
        userNm: 'Sora Choi',
        userProfiles: undefined,
        reviewText: {
          type: 'text',
          comment: '텍스트 대비가 약해서 색상을 조금 더 진하게 해주세요.',
        },
        createAt: '2026-02-03T11:05:00Z',
      },
      {
        id: 303,
        parentId: 302,
        mrInfoSeq: '2001',
        userId: 'yuna',
        userNm: 'Yuna Park',
        userProfiles: undefined,
        reviewText: {
          type: 'text',
          comment: '반영했습니다. 확인 부탁드려요.',
        },
        createAt: '2026-02-03T11:40:00Z',
      },
    ],
  },
];

const description = `### 변경 요약
- 프로필 카드에 이메일, 역할 배지를 추가했습니다.
- 조직 멤버 리스트에서 상세 보기로 진입할 수 있게 UX를 정리했습니다.
- 마이그레이션 안내를 위한 스텝 가이드를 포함했습니다.

### 테스트
- [x] 유닛 테스트 통과
- [x] 브라우저별 시각 확인
- [ ] 접근성 리포트 업데이트

### 참고
> 다음 릴리즈에서 사용자 상세 페이지도 동일한 레이아웃으로 정리할 예정입니다.

\`\`\`tsx
export const formatUserLabel = (user: User) => {
  return \`\${user.name} (\${user.email})\`;
};
\`\`\`
`;

export const mockMergeRequestDetail: MergeRequestDetailData = {
  mr: {
    mrInfoSeq: 2001,
    mergeRequestIid: '218',
    envGrpNm: 'design-system',
    prjId: 'frontend',
    prjNm: 'design-system/frontend',
    sourceBranchNm: 'feature/profile-badge',
    targetBranchNm: 'develop',
    mrTitle: '프로필 카드에 이메일 정보와 배지 추가',
    mrDesc: description,
    mrRequesterId: 'yuna',
    mrRequesterNm: null,
    mrStatus: 'open',
    requestDttm: '2026-02-03 09:12',
    approveStatus: 'pending',
    reviewerNm: null,
    reviewerDttm: undefined,
    requester: {
      userNm: 'Yuna Park',
      deptNm: 'Design',
    },
  },
  reviews: [
    {
      id: 5001,
      parentId: 0,
      mrInfoSeq: '2001',
      userId: '19102143',
      userNm: 'Minho Lee',
      userProfiles: 'https://example.com/profiles/u2026001.png',
      reviewText: {
        type: '단순리뷰',
        comment: '이 부분에서 null guard를 추가하면 안전할 것 같아요.',
        position: {
          positionType: 'text',
          baseSha: 'base-sha',
          startSha: 'start-sha',
          headSha: 'head-sha',
          oldPath: 'src/components/ProfileCard.tsx',
          newPath: 'src/components/ProfileCard.tsx',
          newLine: 1,
        },
      },
      status: 'active',
      createAt: '2026-01-29 18:49:17.972699+09',
      updateAt: '2026-01-29 18:49:17.972699+09',
    },
    {
      id: 5002,
      parentId: 0,
      mrInfoSeq: '2001',
      userId: '19102144',
      userNm: 'Sora Choi',
      userProfiles: 'https://example.com/profiles/u2026002.png',
      reviewText: {
        type: '단순리뷰',
        comment: '텍스트 대비가 약해서 색상을 조금 더 진하게 해주세요.',
        position: {
          positionType: 'text',
          baseSha: 'base-sha',
          startSha: 'start-sha',
          headSha: 'head-sha',
          oldPath: 'src/components/UserBadge.tsx',
          newPath: 'src/components/UserBadge.tsx',
          newLine: 2,
        },
      },
      status: 'active',
      createAt: '2026-01-29 18:55:17.972699+09',
      updateAt: '2026-01-29 18:55:17.972699+09',
    },
  ],
  ui: {
    pipelineStatus: 'running',
    updatedAt: '2026-02-04 08:45',
    labels: ['design', 'frontend', 'needs-review'],
    stats: {
      commits: 5,
      filesChanged: 12,
      additions: 318,
      deletions: 84,
    },
    commits: [
      {
        id: 'a81e2c7f52',
        title: 'feat: refine MR review thread composer UX',
        authorName: 'Yuna Park',
        committedAt: '2026-02-09T08:10:00Z',
        tag: 'frontend',
        pipelineStatus: 'passed',
      },
      {
        id: 'f37bc91ad2',
        title: 'fix: align merge status block spacing and typography',
        authorName: 'Minho Lee',
        committedAt: '2026-02-09T04:24:00Z',
        pipelineStatus: 'running',
      },
      {
        id: '0c1de55be1',
        title: 'chore: add issue and milestone selectors on MR sidebar',
        authorName: 'Sora Choi',
        committedAt: '2026-02-08T09:48:00Z',
        tag: 'ux',
        pipelineStatus: 'failed',
      },
    ],
    mergeOptions: {
      deleteSourceBranchAfterMerge: false,
      squashCommits: false,
    },
    inlineDiffContextByThreadId: {
      301: {
        oldCode: `const profile = getProfile(user);
const name = profile.name;
return name;`,
        newCode: `const profile = getProfile(user);
if (!profile) return '-';
const name = profile.name;
return name;`,
      },
      302: {
        oldCode: `const badgeColor = isActive ? 'green' : 'gray';
return <Badge color={badgeColor} />;`,
        newCode: `const badgeColor = isActive ? 'lime' : 'gray';
return <Badge color={badgeColor} bordered />;`,
      },
    },
    approvalSummary: {
      required: 2,
      approved: 0,
      processing: 1,
    },
    approverInfo: {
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
          reviewId: '15',
          status: false,
        },
      ],
    },
    canCurrentUserApprove: true,
    hasCurrentUserApproved: false,
    currentUserCandidateIds: ['20200080', 'minho'],
    currentUserProjectRoleCode: 'DEV1',
    requesterProjectRoleCode: 'DEV1',
    approvalScope: 'assignedApprovers',
    rejectedApprovalEntries: [],
    reviewers: [
      {
        id: '19102143',
        name: '홍인택',
        username: '19102143',
        userRoleCode: 'DEV1',
      },
      {
        id: '20200080',
        name: '김여리',
        username: '20200080',
        userRoleCode: 'DEV1',
      },
    ],
    assignees: [
      {
        id: 'jae',
        name: 'Jae Kim',
        username: 'jae',
      },
    ],
    threads,
    securitySummary: {
      status: true,
      severityCounts: {
        critical: 31,
        veryHigh: 0,
        high: 12,
        medium: 0,
        low: 0,
        veryLow: 0,
      },
      scanCompletedAt: '2026-02-04T06:30:00Z',
    },
  },
};

export const mockMergeRequestDetailAllReviewablePending: MergeRequestDetailData = {
  ...mockMergeRequestDetail,
  mr: {
    ...mockMergeRequestDetail.mr,
    mergeRequestIid: '341',
    mrTitle: '[Mock] 리뷰어 0명 / 모두 리뷰 가능 / 리뷰 요청 대기',
    mrStatus: 'open',
    approveStatus: 'pending',
    reviewerNm: null,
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
    canCurrentUserApprove: true,
    hasCurrentUserApproved: false,
    currentUserProjectRoleCode: 'DEV1',
    requesterProjectRoleCode: 'DEV1',
    approvalScope: 'allMembers',
    rejectedApprovalEntries: [],
    reviewers: [],
  },
};
