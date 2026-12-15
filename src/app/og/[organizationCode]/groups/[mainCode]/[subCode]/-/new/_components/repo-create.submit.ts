import type { PostProjectCreateRequestRequestBody } from '@gitsop/api-sdk';
import type {
  RepoCreateRequestFormValues,
  RepoCreateRequestMattermostChannelValue,
} from '@/components/groups/repo-create-request-screen/types';
import { isRepoCreateMattermostIntegrationKey, normalizeRepoCreateIntegrationKey } from '@/lib/groups/repo-create-integrations';
import { buildRepositoryName } from '@/lib/utils/text-normalization';
import { normalizePipelineDeployEnvValue } from '@/lib/utils/pipeline-code-dept';
import {
  getApiClient,
  postProjectCreateRequest,
} from '@/services/apis';
import { hasTextValue, isContainerDeployEnv } from '@/lib/groups/repo-create-shared';
import { toRepoCreateErrorMessage } from './repo-create.runtime';

type RepoCreateMattermostChannelType = NonNullable<RepoCreateRequestMattermostChannelValue['channelType']>;
type RepoCreateMattermostData = Array<{
  type: RepoCreateMattermostChannelType;
  mattermostId: string;
}>;

type RepoCreatePluginPayloadItem = {
  use: boolean;
  data?: RepoCreateMattermostData;
};

type RepoCreatePluginsInfo = {
  common?: {
    projectId?: string;
  };
  eCAMS: Record<string, never>;
} & Record<string, RepoCreatePluginPayloadItem | { projectId?: string } | Record<string, never> | undefined>;

type RepoCreateRequestBody = Omit<PostProjectCreateRequestRequestBody, 'pluginsInfo'> & {
  cicd?: {
    cicdTool?: string;
    cicdId?: string;
    host?: string;
    jenkinsJobs?: string[];
  };
  pluginsInfo?: RepoCreatePluginsInfo;
};

type RepoCreateSubmitSubGroup = {
  id?: string | null;
  name?: string | null;
};

type RepoCreateSubmitCicdHost = {
  cicdId?: string | null;
  host?: string | null;
};

type RepoCreateResolvedCicd = {
  cicdId?: string;
  host?: string;
};

const buildMattermostPluginData = (
  channels?: RepoCreateRequestFormValues['mattermostChannels'],
): RepoCreateMattermostData => {
  const seen = new Set<string>();
  return (channels ?? []).reduce<RepoCreateMattermostData>((acc, channel) => {
    const normalizedChannelType = channel.channelType?.trim() as RepoCreateMattermostChannelType | undefined;
    const mattermostId = channel.channelId?.trim();

    if (!channel.verified || !normalizedChannelType || !mattermostId || seen.has(mattermostId)) {
      return acc;
    }

    seen.add(mattermostId);
    acc.push({
      type: normalizedChannelType,
      mattermostId,
    });
    return acc;
  }, []);
};

const buildRepoCreatePluginsInfo = (
  input: {
    values: RepoCreateRequestFormValues;
    availablePluginKeys: string[];
  },
): RepoCreatePluginsInfo => {
  const selectedPluginKeys = new Set(
    (input.values.etcApis ?? [])
      .map((key) => normalizeRepoCreateIntegrationKey(key))
      .filter((key) => key.length > 0),
  );
  const availablePluginKeys = Array.from(new Set(
    input.availablePluginKeys
      .map((key) => normalizeRepoCreateIntegrationKey(key))
      .filter((key) => key.length > 0),
  ));
  const pluginEntries = availablePluginKeys.reduce<Record<string, RepoCreatePluginPayloadItem>>((acc, key) => {
    const isSelected = selectedPluginKeys.has(key);

    acc[key] = isRepoCreateMattermostIntegrationKey(key)
      ? {
          use: isSelected,
          data: isSelected ? buildMattermostPluginData(input.values.mattermostChannels) : [],
        }
      : {
          use: isSelected,
        };

    return acc;
  }, {});

  return {
    common: { projectId: '' },
    eCAMS: {},
    ...pluginEntries,
  };
};

const resolveRepoCreateCicd = (input: {
  selectedValue?: string;
  cicdHosts: RepoCreateSubmitCicdHost[];
}): RepoCreateResolvedCicd => {
  const normalizedSelectedValue = input.selectedValue?.trim();

  if (!normalizedSelectedValue) {
    return {};
  }

  const matchedById = input.cicdHosts.find((item) => item.cicdId?.trim() === normalizedSelectedValue);

  if (matchedById) {
    return {
      cicdId: matchedById.cicdId?.trim() || undefined,
      host: matchedById.host?.trim() || undefined,
    };
  }
  return {};
};

export const buildRepoCreateRequestBody = (input: {
  values: RepoCreateRequestFormValues;
  availablePluginKeys: string[];
  selectedRootGroupId?: number;
  subGroups: RepoCreateSubmitSubGroup[];
  cicdHosts: RepoCreateSubmitCicdHost[];
}) => {
  const { values } = input;
  const matchedSubGroup = input.subGroups.find((group) => group.name === values.subGroup);
  const repositoryName = buildRepositoryName({
    rootGroup: values.rootGroup,
    subGroup: values.subGroup,
    projectName: values.projectName,
  });
  const normalizedDeployEnv = normalizePipelineDeployEnvValue(values.deployEnv);
  const hasPipelineConfig = hasTextValue(normalizedDeployEnv);
  const isContainerEnv = isContainerDeployEnv(normalizedDeployEnv);
  const cicdTool = values.cicdTool?.trim();
  const resolvedCicd = resolveRepoCreateCicd({
    selectedValue: values.cicdId,
    cicdHosts: input.cicdHosts,
  });
  const jenkinsJobs = (values.jenkinsJobs ?? [])
    .map((job) => job.trim())
    .filter((job) => job.length > 0);

  const requestBody: RepoCreateRequestBody = {
    prjCrtTitle: values.requestTitle,
    prjCrtDesc: values.requestContent,
    name: repositoryName,
    groupName: values.rootGroup,
    groupId: input.selectedRootGroupId ? String(input.selectedRootGroupId) : '',
    subGroupName: values.subGroup,
    subGroupId: matchedSubGroup?.id ?? '',
    language: values.language,
    languageVersion: values.languageVersion,
    framework: values.framework,
    buildTool: values.etc,
    envType: hasPipelineConfig ? normalizedDeployEnv : undefined,
    registry: hasPipelineConfig && isContainerEnv ? values.repository : undefined,
    targetDir: hasPipelineConfig && !isContainerEnv ? values.targetDir : undefined,
    deployCluster: hasPipelineConfig ? values.deployCluster : undefined,
    cicd: cicdTool && (resolvedCicd.cicdId || resolvedCicd.host)
      ? {
          cicdTool,
          cicdId: resolvedCicd.cicdId,
          host: resolvedCicd.host,
          jenkinsJobs: jenkinsJobs.length > 0 ? jenkinsJobs : undefined,
        }
      : undefined,
    pluginsInfo: buildRepoCreatePluginsInfo({
      values,
      availablePluginKeys: input.availablePluginKeys,
    }),
  };

  return requestBody;
};

export const submitRepoCreateRequest = async (input: {
  values: RepoCreateRequestFormValues;
  availablePluginKeys: string[];
  selectedRootGroupId?: number;
  subGroups: RepoCreateSubmitSubGroup[];
  cicdHosts: RepoCreateSubmitCicdHost[];
  submitFailedMessage: string;
}) => {
  try {
    const requestBody = buildRepoCreateRequestBody(input);

    const response = await postProjectCreateRequest(getApiClient(), {
      pathParams: {},
      body: requestBody as PostProjectCreateRequestRequestBody,
    });

    if (Number(response.resultCode) !== 200) {
      throw new Error((response.resultMessage ?? '').trim() || input.submitFailedMessage);
    }
  } catch (error) {
    throw new Error(toRepoCreateErrorMessage(error, input.submitFailedMessage));
  }
};
