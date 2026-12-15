import type { TagsScreenData } from './types';

export const mockTagsScreenData: TagsScreenData = {
  projectName: 'root-sub-repo1',
  branchOptions: ['main', 'develop', 'release/2026.01', 'feature/tags-screen'],
  commitOptions: [
    { sha: 'ab12cd345678', title: '2026 Q1 안정화 릴리스 준비' },
    { sha: 'ef45gh678901', title: '긴급 hotfix 반영' },
  ],
  items: [
    {
      id: 'tag-1',
      name: 'v2.3.0',
      description: '2026 Q1 안정화 릴리스',
      createdAt: '2026.01.04',
      targetSha: 'ab12cd3',
      targetType: 'branch',
      targetRef: 'release/2026.01',
    },
    {
      id: 'tag-2',
      name: 'v2.2.1',
      description: '긴급 hotfix 배포',
      createdAt: '2025.12.30',
      targetSha: 'ef45gh6',
      targetType: 'branch',
      targetRef: 'main',
    },
    {
      id: 'tag-3',
      name: 'v2.2.0',
      description: 'MR 성능 개선 포함',
      createdAt: '2025.12.18',
      targetSha: 'ij78kl9',
      targetType: 'commit',
      targetRef: 'ij78kl9',
    },
    {
      id: 'tag-4',
      name: 'v2.1.0',
      description: 'Pipelines UI 개편',
      createdAt: '2025.11.27',
      targetSha: 'mn01op2',
      targetType: 'branch',
      targetRef: 'develop',
    },
  ],
};
