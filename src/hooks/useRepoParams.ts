import { useParams } from 'next/navigation';
import { repositories } from '@/demo/repositories';
import { buildRepositoryBasePath, NO_SUBGROUP_ROUTE_SEGMENT } from '@/lib/utils/repository-path';

const decodePathParam = (value: string | string[] | undefined) => {
  const rawValue = Array.isArray(value) ? value[0] : value;
  if (!rawValue) return '';
  try {
    return decodeURIComponent(rawValue);
  } catch {
    return rawValue;
  }
};

export interface RepoParams {
  organizationCode: string;
  mainCode: string;
  subCode: string;
  repoCode: string;
  projectId: number;
  isProjectIdResolving: boolean;
  basePath: string;
}

export function useRepoParams(): RepoParams {
  const params = useParams<Record<string, string | string[] | undefined>>();

  const organizationCode = decodePathParam(params.organizationCode);
  const name = decodePathParam(params.repoCode);
  const repository = repositories.find(repo => repo.name === name.toLowerCase());
  const mainCode = repository?.parentGroupNm ?? decodePathParam(params.mainCode);
  const subCode = repository?.groupNm ?? (decodePathParam(params.subCode) || NO_SUBGROUP_ROUTE_SEGMENT);
  const repoCode = repository?.name ?? name;
  return {
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId: repository?.id ?? 0,
    isProjectIdResolving: false,
    basePath: buildRepositoryBasePath({ organizationCode, mainCode, subCode, repoCode }),
  };
}
