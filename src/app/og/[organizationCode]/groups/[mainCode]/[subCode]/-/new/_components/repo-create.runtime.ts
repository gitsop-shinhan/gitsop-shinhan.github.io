import type {
  RepoCreateSubmitErrorCode,
  RepoCreateOption,
  RepoCreateRequestFormValues,
  RepoCreateRequestScreenData,
} from '@/components/groups/repo-create-request-screen/types';
import { RepoCreateSubmitError } from '@/components/groups/repo-create-request-screen/types';
import {
  hasTextValue,
} from '@/lib/groups/repo-create-shared';
import {
  buildRepoCreateIntegrationOptions,
} from '@/lib/groups/repo-create-integrations';
import {
  toPipelineClusterOptions,
  toPipelineDeployEnvOptions,
  toPipelineRegistryOptions,
} from '@/lib/utils/pipeline-code-dept';
import { buildRepositoryGroupPath, normalizeRepositoryGroupPath } from '@/lib/utils/repo-route-cache';
import { isCaseInsensitiveMatch, normalizeRepositoryNameValue } from '@/lib/utils/text-normalization';
import {
  getApiClient,
  getGitGroupGroupIdProjects,
  getGitGroups,
  getGitGroupsGroupId,
  getMngtCicdsVariant2Jenkins,
  getMngtCicdsVariant3GitlabRunner,
  getMngtProjects,
  getProjectCodeDept,
} from '@/services/apis';

interface GitGroupItem {
  id?: string | null;
  name?: string | null;
}

interface CodeDeptItem {
  codeDept0?: string | null;
  codeDept1?: string | null;
  codeDept2?: string | null;
  codeDept3?: string | null;
  codeDept4?: string | null;
}

interface NormalizedCodeDeptItem {
  codeDept0?: string;
  codeDept1?: string;
  codeDept2?: string;
  codeDept3?: string;
  codeDept4?: string;
}

interface CodeManagementItem {
  code?: string | null;
  codeNm?: string | null;
  codeDesc?: string | null;
}

interface CicdHostItem {
  cicdId?: string | null;
  host?: string | null;
  cicdNm?: string | null;
  cicdToolNm?: string | null;
}

type RepoCreateNamespaceItem = {
  full_path?: string | null;
};

type RepoCreateGroupProjectItem = {
  name?: string | null;
  path?: string | null;
  path_with_namespace?: string | null;
  namespace?: RepoCreateNamespaceItem | null;
};

export const toNumberId = (id?: string | null) => {
  const parsed = Number(id);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
};

const normalizeCodeDeptItems = (items: CodeDeptItem[]): NormalizedCodeDeptItem[] => {
  return items.map((item) => ({
    codeDept0: item.codeDept0 ?? undefined,
    codeDept1: item.codeDept1 ?? undefined,
    codeDept2: item.codeDept2 ?? undefined,
    codeDept3: item.codeDept3 ?? undefined,
    codeDept4: item.codeDept4 ?? undefined,
  }));
};

const toUniqueOptions = (items: NormalizedCodeDeptItem[], field: keyof NormalizedCodeDeptItem) => {
  const seen = new Set<string>();
  return items.reduce<RepoCreateOption[]>((acc, item) => {
    const value = item[field]?.trim();

    if (!value || seen.has(value)) {
      return acc;
    }

    seen.add(value);
    acc.push({ value, label: value });
    return acc;
  }, []);
};

const toUniqueLabeledOptions = (items: Array<{ value?: string; label?: string }>) => {
  const seen = new Set<string>();

  return items.reduce<RepoCreateOption[]>((acc, item) => {
    const textValue = item.value?.trim();

    if (!textValue || seen.has(textValue)) {
      return acc;
    }

    seen.add(textValue);
    acc.push({
      value: textValue,
      label: item.label && item.label.trim().length > 0 ? item.label : textValue,
    });
    return acc;
  }, []);
};

const toCicdToolOptions = (items: CodeManagementItem[]) => {
  return items.flatMap<RepoCreateOption>((item) => {
    const value = item.code?.trim() || item.codeNm?.trim();
    const label = item.codeNm?.trim() || item.codeDesc?.trim() || value;

    if (!value || !label) {
      return [];
    }

    return [{ value, label }];
  });
};

export const toRepoCreateErrorMessage = (error: unknown, fallback: string) => {
  return error instanceof Error && error.message.trim().length > 0
    ? error.message
    : fallback;
};

const resolveRepoCreateGroupPathFromProject = (project: RepoCreateGroupProjectItem) => {
  const namespaceFullPath = project.namespace?.full_path?.trim();
  if (namespaceFullPath) {
    return namespaceFullPath;
  }

  const pathWithNamespace = project.path_with_namespace?.trim();
  if (pathWithNamespace) {
    const segments = pathWithNamespace
      .split('/')
      .map((segment) => segment.trim())
      .filter(Boolean);

    if (segments.length >= 2) {
      return segments.slice(0, -1).join('/');
    }
  }

  return undefined;
};

const buildRepoCreateSubmitError = (
  code: RepoCreateSubmitErrorCode,
  message: string,
): RepoCreateSubmitError => new RepoCreateSubmitError(code, message);

export const isRepoCreateDuplicateRepositoryName = (input: {
  projects: RepoCreateGroupProjectItem[];
  repositoryName: string;
  rootGroup?: string;
  subGroup?: string;
}) => {
  const targetRepositoryName = normalizeRepositoryNameValue(input.repositoryName);
  if (!targetRepositoryName) {
    return false;
  }

  const targetGroupPath = normalizeRepositoryGroupPath(
    buildRepositoryGroupPath(input.rootGroup ?? '', input.subGroup),
  );

  return input.projects.some((project) => {
    const normalizedProjectName = normalizeRepositoryNameValue(project.name);
    const normalizedProjectPath = normalizeRepositoryNameValue(project.path);
    const isNameMatch = normalizedProjectName === targetRepositoryName
      || normalizedProjectPath === targetRepositoryName;

    if (!isNameMatch) {
      return false;
    }

    if (!targetGroupPath) {
      return true;
    }

    const projectGroupPath = normalizeRepositoryGroupPath(
      resolveRepoCreateGroupPathFromProject(project),
    );

    return !projectGroupPath || projectGroupPath === targetGroupPath;
  });
};

export const fetchRepoCreateGroupProjects = async (groupId: number) => {
  const response = await getGitGroupGroupIdProjects(getApiClient(), {
    pathParams: { groupId },
  });
  return response.result?.projects ?? [];
};

export const assertRepoCreateRepositoryNameAvailable = async (input: {
  repositoryName: string;
  rootGroup?: string;
  subGroup?: string;
  subGroupId?: number;
  duplicateMessage: string;
  checkFailedMessage: string;
  fetchProjects?: (groupId: number) => Promise<RepoCreateGroupProjectItem[]>;
}) => {
  if (!input.subGroupId || input.subGroupId <= 0) {
    throw buildRepoCreateSubmitError('repository_name_check_failed', input.checkFailedMessage);
  }

  const fetchProjects = input.fetchProjects ?? fetchRepoCreateGroupProjects;

  try {
    const projects = await fetchProjects(input.subGroupId);
    const duplicated = isRepoCreateDuplicateRepositoryName({
      projects,
      repositoryName: input.repositoryName,
      rootGroup: input.rootGroup,
      subGroup: input.subGroup,
    });

    if (duplicated) {
      throw buildRepoCreateSubmitError('repository_name_duplicate', input.duplicateMessage);
    }
  } catch (error) {
    if (error instanceof Error && 'code' in error && (
      (error as RepoCreateSubmitError).code === 'repository_name_duplicate'
      || (error as RepoCreateSubmitError).code === 'repository_name_check_failed'
    )) {
      throw error;
    }
    throw buildRepoCreateSubmitError('repository_name_check_failed', input.checkFailedMessage);
  }
};

export const fetchRepoCreateRootGroups = async () => {
  return getGitGroups(getApiClient(), { pathParams: {} });
};

export const fetchRepoCreateSubGroups = async (rootGroupId: number) => {
  return getGitGroupsGroupId(getApiClient(), {
    pathParams: { groupId: rootGroupId },
  });
};

const fetchRepoCreateCodeDeptList = async (query: Record<string, string>) => {
  return getProjectCodeDept(getApiClient(), { pathParams: {}, query });
};

export const fetchRepoCreateLanguages = async () => {
  return fetchRepoCreateCodeDeptList({ dept1: 'LANG' });
};

export const fetchRepoCreateVersions = async (language: string) => {
  return fetchRepoCreateCodeDeptList({ dept1: 'LANG', dept2: language });
};

export const fetchRepoCreateBuilds = async (language: string, version: string) => {
  return fetchRepoCreateCodeDeptList({ dept1: 'LANG', dept2: language, dept3: version });
};

export const fetchRepoCreatePipelineRoots = async () => {
  return fetchRepoCreateCodeDeptList({ dept1: 'pipeline' });
};

export const fetchRepoCreatePipelines = async (envType: string) => {
  return fetchRepoCreateCodeDeptList({ dept1: 'pipeline', dept2: envType });
};

export const fetchRepoCreatePlugins = async () => {
  return fetchRepoCreateCodeDeptList({ dept1: 'PLUGIN' });
};

export const fetchRepoCreateCicdTools = async () => {
  return getMngtProjects(getApiClient(), {
    pathParams: {},
    query: {
      page: '1',
      perPage: '1',
    },
  });
};

export const fetchRepoCreateJenkinsHosts = async (cicdTool: string) => {
  return getMngtCicdsVariant2Jenkins(getApiClient(), {
    pathParams: {},
    query: {
      cicdTool,
      page: '1',
      perPage: '100',
    },
  });
};

export const fetchRepoCreateGitlabRunnerHosts = async (cicdTool: string) => {
  return getMngtCicdsVariant3GitlabRunner(getApiClient(), {
    pathParams: {},
    query: {
      cicdTool,
      page: '1',
      perPage: '100',
    },
  });
};

export const buildRepoCreateRootGroupOptions = (rootGroups: GitGroupItem[]) => {
  return rootGroups.flatMap<RepoCreateOption>((group) => {
    if (!hasTextValue(group.id) || !group.name) {
      return [];
    }

    return [{ value: group.id.trim(), label: group.name }];
  });
};

export const buildRepoCreateSubGroupOptions = (subGroups: GitGroupItem[]) => {
  return subGroups.flatMap<RepoCreateOption>((group) => {
    if (!hasTextValue(group.id) || !group.name) {
      return [];
    }

    return [{ value: group.id.trim(), label: group.name }];
  });
};

export const resolveRepoCreateInitialRootGroup = (input: {
  rootGroups: GitGroupItem[];
  initialRootGroup?: string;
}) => {
  const matchedGroup = input.rootGroups.find((group) => (
    isCaseInsensitiveMatch(group.name, input.initialRootGroup)
  ));
  const matchedRootGroupValue = hasTextValue(matchedGroup?.id)
    ? matchedGroup.id.trim()
    : undefined;

  return {
    matchedRootGroupName: matchedGroup?.name ?? undefined,
    matchedRootGroupValue,
    matchedRootGroupId: toNumberId(matchedGroup?.id),
  };
};

export const resolveRepoCreateInitialSubGroup = (input: {
  subGroups: GitGroupItem[];
  initialSubGroup?: string;
}) => {
  const matchedGroup = input.subGroups.find((group) => (
    isCaseInsensitiveMatch(group.name, input.initialSubGroup)
  ));
  const matchedSubGroupValue = hasTextValue(matchedGroup?.id)
    ? matchedGroup.id.trim()
    : undefined;

  return {
    matchedSubGroupName: matchedGroup?.name ?? undefined,
    matchedSubGroupValue,
  };
};

export const buildRepoCreateScreenData = (input: {
  initialValues: Partial<RepoCreateRequestFormValues>;
  rootGroups: GitGroupItem[];
  subGroups: GitGroupItem[];
  languageCodeList: CodeDeptItem[];
  versionCodeList: CodeDeptItem[];
  buildCodeList: CodeDeptItem[];
  pipelineRootCodeList: CodeDeptItem[];
  pipelineCodeList: CodeDeptItem[];
  pluginCodeList: CodeDeptItem[];
  cicdToolList: CodeManagementItem[];
  jenkinsHosts: CicdHostItem[];
  gitlabRunnerHosts: CicdHostItem[];
  selectedLanguage?: string;
  selectedVersion?: string;
  selectedFramework?: string;
  selectedRegistry?: string;
  isVersionFetched: boolean;
  isBuildFetched: boolean;
  isCicdToolLoading: boolean;
  isJenkinsHostLoading: boolean;
  isGitlabHostLoading: boolean;
  isEtcApiLoading: boolean;
  isSubmitting: boolean;
  errorMessage?: string;
}): RepoCreateRequestScreenData => {
  const rootGroupOptions = buildRepoCreateRootGroupOptions(input.rootGroups);
  const subGroupOptions = buildRepoCreateSubGroupOptions(input.subGroups);
  const languageCodeList = normalizeCodeDeptItems(input.languageCodeList);
  const versionCodeList = normalizeCodeDeptItems(input.versionCodeList);
  const buildCodeList = normalizeCodeDeptItems(input.buildCodeList);
  const pipelineRootCodeList = normalizeCodeDeptItems(input.pipelineRootCodeList);
  const pipelineCodeList = normalizeCodeDeptItems(input.pipelineCodeList);
  const pluginCodeList = normalizeCodeDeptItems(input.pluginCodeList);
  const languageOptions = toUniqueOptions(languageCodeList, 'codeDept1');
  const versionOptions = toUniqueOptions(versionCodeList, 'codeDept2');
  const frameworkOptions = toUniqueOptions(
    input.selectedVersion ? buildCodeList : versionCodeList,
    'codeDept3',
  );

  const buildToolOptions = toUniqueOptions(
    input.selectedFramework
      ? buildCodeList.filter((item) => item.codeDept3 === input.selectedFramework)
      : buildCodeList,
    'codeDept4',
  );

  const deployEnvOptions = toPipelineDeployEnvOptions<RepoCreateOption>(pipelineRootCodeList);
  const registryOptions = toPipelineRegistryOptions<RepoCreateOption>(pipelineCodeList);
  const clusterOptions = input.selectedRegistry
    ? toPipelineClusterOptions<RepoCreateOption>(pipelineCodeList, input.selectedRegistry)
    : [];

  const etcApiItems = buildRepoCreateIntegrationOptions(
    pluginCodeList.map((item) => item.codeDept1),
  );

  const cicdToolOptions = toCicdToolOptions(input.cicdToolList);
  const jenkinsHostOptions = toUniqueLabeledOptions(
    input.jenkinsHosts.map((item) => ({
      value: item.cicdId ?? undefined,
      label: item.cicdNm ?? undefined,
    })),
  );
  const gitlabHostOptions = toUniqueLabeledOptions(
    input.gitlabRunnerHosts.map((item) => ({
      value: item.cicdId ?? undefined,
      label: item.cicdNm ?? undefined,
    })),
  );

  return {
    initialValues: input.initialValues,
    rootGroupOptions,
    subGroupOptions,
    languageOptions,
    versionOptions,
    frameworkOptions,
    buildToolOptions,
    deployEnvOptions,
    registryOptions,
    clusterOptions,
    cicdToolOptions,
    jenkinsHostOptions,
    gitlabHostOptions,
    etcApiItems,
    isVersionFreeInput: !!input.selectedLanguage && input.isVersionFetched && versionOptions.length === 0,
    isFrameworkFreeInput: !!input.selectedLanguage
      && (input.selectedVersion ? input.isBuildFetched : input.isVersionFetched)
      && frameworkOptions.length === 0,
    isBuildToolFreeInput: !!input.selectedLanguage
      && !!input.selectedVersion
      && input.isBuildFetched
      && buildToolOptions.length === 0,
    isCicdToolLoading: input.isCicdToolLoading,
    isJenkinsHostLoading: input.isJenkinsHostLoading,
    isGitlabHostLoading: input.isGitlabHostLoading,
    isEtcApiLoading: input.isEtcApiLoading,
    isSubmitting: input.isSubmitting,
    errorMessage: input.errorMessage,
  };
};
