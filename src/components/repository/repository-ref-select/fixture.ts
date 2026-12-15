import type { RepositoryRefSelectData } from './types';

export const mockRepositoryRefSelectData: RepositoryRefSelectData = {
  selectedName: 'main',
  selectedType: 'branch',
  branchOptions: [
    { type: 'branch', name: 'main' },
    { type: 'branch', name: 'feature/auth-flow' },
    { type: 'branch', name: 'release/2026.03' },
  ],
  tagOptions: [
    { type: 'tag', name: 'v1.0.0', sha: '3f4c2108f26b84b3d5ff2d5a88aa70fcb144f901' },
    { type: 'tag', name: 'v1.1.0', sha: '1a5d7686f1cf3f5db7029712e5ea8b99530c8caa' },
  ],
  commitOptions: [],
};
