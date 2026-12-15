'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import RepoCreateRequestScreen from '@/components/groups/repo-create-request-screen';
import { createRepoCreateRequestScreenActions } from '@/components/groups/repo-create-request-screen/actions';
import type {
  RepoCreateRequestFormValues,
  RepoCreateRequestScreenData,
} from '@/components/groups/repo-create-request-screen/types';
import { RepoCreateSubmitError } from '@/components/groups/repo-create-request-screen/types';
import { searchRepositories } from '@/demo/repositories';
import { lookupMattermostChannel } from '@/services/mattermost-api';
import {
  GITLAB_RUNNER_CICD_TOOL_CODE,
  isContainerDeployEnv,
} from '@/lib/groups/repo-create-shared';
import {
  buildRepoCreateScreenData,
  fetchRepoCreateBuilds,
  fetchRepoCreateCicdTools,
  fetchRepoCreateGitlabRunnerHosts,
  fetchRepoCreateJenkinsHosts,
  fetchRepoCreateLanguages,
  fetchRepoCreatePipelines,
  fetchRepoCreatePipelineRoots,
  fetchRepoCreatePlugins,
  fetchRepoCreateVersions,
  toRepoCreateErrorMessage,
} from './repo-create.runtime';
import { submitRepoCreateRequest } from './repo-create.submit';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';

const REPO_CREATE_MESSAGE_FALLBACKS = {
  loadFailed: 'Failed to load the repository creation screen data.',
  submitFailed: 'Failed to submit repository creation request.',
} as const;

interface CreateRepoFormProps {
  onCancel: () => void;
  onSuccess?: () => void;
}

export default function CreateRepoForm({
  onCancel,
  onSuccess,
}: CreateRepoFormProps) {
  const { organizationCode } = useParams<{ organizationCode: string }>();
  const t = useTranslations('repoCreate');
  const loadFailedMessage = t.has('message.loadFailed')
    ? t('message.loadFailed')
    : REPO_CREATE_MESSAGE_FALLBACKS.loadFailed;
  const submitFailedMessage = t.has('message.submitFailed')
    ? t('message.submitFailed')
    : REPO_CREATE_MESSAGE_FALLBACKS.submitFailed;
  const duplicateRepositoryNameMessage = t.has('validation.repositoryNameDuplicate')
    ? t('validation.repositoryNameDuplicate')
    : submitFailedMessage;
  const [selectedLanguage, setSelectedLanguage] = useState<string>();
  const [selectedVersion, setSelectedVersion] = useState<string>();
  const [selectedFramework, setSelectedFramework] = useState<string>();
  const [selectedEnvType, setSelectedEnvType] = useState<string>();
  const [selectedRegistry, setSelectedRegistry] = useState<string>();
  const [selectedCicdTool, setSelectedCicdTool] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const langQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'projectCodeDept', 'LANG'),
    queryFn: fetchRepoCreateLanguages,
  });

  const versionQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'projectCodeDept', 'LANG', selectedLanguage),
    queryFn: () => fetchRepoCreateVersions(selectedLanguage!),
    enabled: !!selectedLanguage,
  });

  const buildQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'projectCodeDept', 'LANG', selectedLanguage, selectedVersion),
    queryFn: () => fetchRepoCreateBuilds(selectedLanguage!, selectedVersion!),
    enabled: !!selectedLanguage && !!selectedVersion,
  });

  const pipelineRootQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'projectCodeDept', 'pipeline', 'root'),
    queryFn: fetchRepoCreatePipelineRoots,
  });

  const pipelineQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'projectCodeDept', 'pipeline', selectedEnvType),
    queryFn: () => fetchRepoCreatePipelines(selectedEnvType!),
    enabled: isContainerDeployEnv(selectedEnvType),
  });

  const pluginQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'projectCodeDept', 'PLUGIN'),
    queryFn: fetchRepoCreatePlugins,
    staleTime: 0,
  });

  const cicdToolQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'mngtProjects', 'cicdTools'),
    queryFn: fetchRepoCreateCicdTools,
    staleTime: 0,
  });

  const isGitLabTool = selectedCicdTool === GITLAB_RUNNER_CICD_TOOL_CODE;
  const shouldFetchJenkinsStyleHosts = Boolean(selectedCicdTool) && !isGitLabTool;

  const jenkinsHostsQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'mngtCicds', 'jenkins', selectedCicdTool),
    queryFn: () => fetchRepoCreateJenkinsHosts(selectedCicdTool!),
    enabled: shouldFetchJenkinsStyleHosts,
    staleTime: 0,
  });

  const gitlabRunnerHostsQuery = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'mngtCicds', 'gitlab-runner', selectedCicdTool),
    queryFn: () => fetchRepoCreateGitlabRunnerHosts(selectedCicdTool!),
    enabled: isGitLabTool,
    staleTime: 0,
  });

  const errorMessage = useMemo(() => {
    const fallback = loadFailedMessage;
    const queryErrors = [
      langQuery.error,
      pipelineRootQuery.error,
      pipelineQuery.error,
      cicdToolQuery.error,
    ];

    const firstError = queryErrors.find(Boolean);
    return firstError ? toRepoCreateErrorMessage(firstError, fallback) : undefined;
  }, [
    cicdToolQuery.error,
    pipelineQuery.error,
    pipelineRootQuery.error,
    langQuery.error,
    loadFailedMessage,
  ]);

  const data = useMemo<RepoCreateRequestScreenData>(() => {
    return buildRepoCreateScreenData({
      initialValues: {},
      rootGroups: [],
      subGroups: [],
      languageCodeList: langQuery.data?.result?.ProjectsCodeList ?? [],
      versionCodeList: versionQuery.data?.result?.ProjectsCodeList ?? [],
      buildCodeList: buildQuery.data?.result?.ProjectsCodeList ?? [],
      pipelineRootCodeList: pipelineRootQuery.data?.result?.ProjectsCodeList ?? [],
      pipelineCodeList: pipelineQuery.data?.result?.ProjectsCodeList ?? [],
      pluginCodeList: pluginQuery.data?.result?.ProjectsCodeList ?? [],
      cicdToolList: cicdToolQuery.data?.result?.cicdTools ?? [],
      jenkinsHosts: jenkinsHostsQuery.data?.result?.cicds ?? [],
      gitlabRunnerHosts: gitlabRunnerHostsQuery.data?.result?.cicds ?? [],
      selectedLanguage,
      selectedVersion,
      selectedFramework,
      selectedRegistry,
      isVersionFetched: versionQuery.isFetched,
      isBuildFetched: buildQuery.isFetched,
      isCicdToolLoading: cicdToolQuery.isFetching,
      isJenkinsHostLoading: jenkinsHostsQuery.isFetching,
      isGitlabHostLoading: gitlabRunnerHostsQuery.isFetching,
      isEtcApiLoading: pluginQuery.isFetching,
      isSubmitting,
      errorMessage,
    });
  }, [
    buildQuery.data,
    buildQuery.isFetched,
    cicdToolQuery.data,
    cicdToolQuery.isFetching,
    errorMessage,
    gitlabRunnerHostsQuery.data,
    gitlabRunnerHostsQuery.isFetching,
    isSubmitting,
    jenkinsHostsQuery.data,
    jenkinsHostsQuery.isFetching,
    langQuery.data,
    pipelineQuery.data,
    pipelineRootQuery.data,
    pluginQuery.data,
    pluginQuery.isFetching,
    selectedFramework,
    selectedLanguage,
    selectedRegistry,
    selectedVersion,
    versionQuery.data,
    versionQuery.isFetched,
  ]);

  const actions = useMemo(() => createRepoCreateRequestScreenActions({
    onCancel: async () => {
      onCancel();
    },
    onLanguageChange: async (value?: string) => {
      setSelectedLanguage(value);
      setSelectedVersion(undefined);
      setSelectedFramework(undefined);
    },
    onVersionChange: async (value?: string) => {
      setSelectedVersion(value);
      setSelectedFramework(undefined);
    },
    onFrameworkChange: async (value?: string) => {
      setSelectedFramework(value);
    },
    onDeployEnvChange: async (value?: string) => {
      setSelectedEnvType(value);
      setSelectedRegistry(undefined);
    },
    onRegistryChange: async (value?: string) => {
      setSelectedRegistry(value);
    },
    onCicdToolChange: async (value?: string) => {
      setSelectedCicdTool(value);
    },
    onMattermostLookup: async ({ channelId }) => {
      const lookupResult = await lookupMattermostChannel(channelId);
      return lookupResult.ok;
    },
    onSubmit: async (values: RepoCreateRequestFormValues) => {
      try {
        setIsSubmitting(true);
        const name = values.projectName?.trim().toLowerCase() ?? '';
        if (searchRepositories(name).some(repo => repo.name === name)) {
          throw new RepoCreateSubmitError('repository_name_duplicate', duplicateRepositoryNameMessage);
        }
        await submitRepoCreateRequest({
          values,
          availablePluginKeys: data.etcApiItems.map((item) => item.value),
          subGroups: [],
          cicdHosts: [
            ...(jenkinsHostsQuery.data?.result?.cicds ?? []),
            ...(gitlabRunnerHostsQuery.data?.result?.cicds ?? []),
          ],
          submitFailedMessage,
        });
        onSuccess?.();
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error(toRepoCreateErrorMessage(error, submitFailedMessage));
      } finally {
        setIsSubmitting(false);
      }
    },
  }), [
    gitlabRunnerHostsQuery.data,
    jenkinsHostsQuery.data,
    onCancel,
    onSuccess,
    submitFailedMessage,
    duplicateRepositoryNameMessage,
    data.etcApiItems,
  ]);

  return <RepoCreateRequestScreen data={data} actions={actions} />;
}
