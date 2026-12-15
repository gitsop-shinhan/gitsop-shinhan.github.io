import type { NormalizedProject } from '@/types/project';

/** getMngtProjects 응답 → NormalizedProject[] */
export const normalizeMngtProjects = (
  projects: {
    projectId?: string;
    projectNm?: string;
    parentGroupNm?: string;
    groupNm?: string;
    description?: string;
    createDttm?: string;
  }[] | undefined,
): NormalizedProject[] => {
  return (projects || []).map((p) => ({
    id: Number(p.projectId) || 0,
    name: p.projectNm ?? '',
    parentGroupNm: p.parentGroupNm ?? '',
    groupNm: p.groupNm ?? '',
    description: p.description ?? '',
    createdAt: p.createDttm ?? '',
    lastActivityAt: p.createDttm ?? '',
    starCount: 0,
  }));
};

/** getGitGroupGroupIdProjects 응답 → NormalizedProject[] */
export const normalizeGroupProjects = (
  projects: {
    id?: number;
    name?: string;
    description?: string;
    created_at?: string;
    last_activity_at?: string;
    star_count?: number;
    namespace?: { name?: string; full_path?: string };
  }[] | undefined,
  parentGroupNm: string,
  groupNm: string,
): NormalizedProject[] => {
  return (projects || []).map((p) => ({
    id: p.id ?? 0,
    name: p.name ?? '',
    parentGroupNm,
    groupNm,
    description: p.description ?? '',
    createdAt: p.created_at ?? '',
    lastActivityAt: p.last_activity_at ?? '',
    starCount: p.star_count ?? 0,
  }));
};
