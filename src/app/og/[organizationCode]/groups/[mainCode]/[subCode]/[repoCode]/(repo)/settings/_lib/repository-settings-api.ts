import { clientFeedback } from '@/i18n/client-feedback';
import { getApiClient, getGitProjectsProjectId, updateGitProjectsProjectId } from '@/services/apis';
import { toNumber, toRecord, toRecordArray, toText, type RawRecord } from '@/lib/normalizers/primitive';
import { buildRepositoryDisplayLabel } from '@/lib/utils/repository-path';
import { getRepositoryIntegrationPresentation } from '@/lib/repository-integration-presentation';
import type { RepoSettingsScreenData } from '@/components/settings/repo-settings-screen';
import type { RepoSettingsScreenMattermostChannel } from '@/components/settings/repo-settings-screen/types';
import type {
  RepoSettingsEditScreenChannelType,
  RepoSettingsEditScreenData,
  RepoSettingsEditScreenIntegrationApiKey,
  RepoSettingsEditScreenMattermostChannel,
  RepoSettingsEditScreenSubmitValues,
} from '@/components/settings/repo-settings-edit-screen/types';

type RepositorySettingsRouteContext = {
  projectId: number;
  mainCode: string;
  subCode: string;
  repoCode: string;
  branch?: string;
};

type RepositorySettingsSource = {
  projectName: string;
  repositoryPath?: string;
  defaultBranch?: string;
  groupId?: string;
  groupNm?: string;
  parentGroupId?: string;
  parentGroupNm?: string;
  branchCnt?: number;
  commitCnt?: number;
  createUserId?: string;
  createDttm?: string;
  updateUserId?: string;
  updateDttm?: string;
  pluginsInfo?: RepositorySettingsPluginsInfo;
  pmsInfo?: RawRecord;
};

export type RepositorySettingsEditContext = {
  projectId: string;
};

export type RepositorySettingsEditLoadResult = {
  data: RepoSettingsEditScreenData;
  context: RepositorySettingsEditContext;
};

type RepositorySettingsPluginEntry = {
  use?: boolean;
  data?: unknown;
  [key: string]: unknown;
};

type RepositorySettingsPluginsInfo = Record<string, RepositorySettingsPluginEntry>;

type RepositorySettingsMattermostListItem = {
  type: RepoSettingsEditScreenChannelType;
  mattermostId: string;
};

type RepositorySettingsProjectPluginUpdateBody = {
  common: {
    projectId: string;
  };
  rinoSec: {
    use: boolean;
  };
  bxmCheck: {
    use: boolean;
  };
  mattermost: {
    use: boolean;
    mattermostList: RepositorySettingsMattermostListItem[];
  };
  aiAssistants: {
    use: boolean;
  };
};

const SETTINGS_API_DEFINITIONS = [
  {
    key: 'techAi',
    aliases: ['aiAssistants'],
    canonicalPluginKey: 'aiAssistants',
  },
  {
    key: 'jikirino',
    aliases: ['rinoSec'],
    canonicalPluginKey: 'rinoSec',
  },
  {
    key: 'mattermost',
    aliases: ['mattermost'],
    canonicalPluginKey: 'mattermost',
  },
  {
    key: 'bxm',
    aliases: ['bxmCheck'],
    canonicalPluginKey: 'bxmCheck',
  },
] as const satisfies Array<{
  key: RepoSettingsEditScreenIntegrationApiKey;
  aliases: string[];
  canonicalPluginKey: string;
}>;

const normalizePluginKey = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');

const hasEnabledSettingValue = (value: unknown): boolean => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  if (typeof value === 'object' && value !== null) {
    return Object.values(value as Record<string, unknown>).some((item) => hasEnabledSettingValue(item));
  }
  return false;
};

const resolveRepositoryPath = (mainCode: string, subCode: string, repoCode: string) => {
  return buildRepositoryDisplayLabel({ mainCode, subCode, repoCode });
};

const normalizeOptionalText = (value: unknown) => toText(value);

const normalizeSettingsChannelType = (
  value: unknown,
): RepoSettingsEditScreenChannelType | undefined => {
  const normalized = normalizeOptionalText(value)?.toLowerCase();
  if (normalized === 'user' || normalized === 'private') {
    return 'user';
  }
  if (normalized === 'channel' || normalized === 'team') {
    return 'channel';
  }
  return undefined;
};

const normalizePluginsInfo = (
  value: unknown,
): RepositorySettingsPluginsInfo | undefined => {
  const record = toRecord(value);
  if (!record) {
    return undefined;
  }

  return Object.entries(record).reduce<RepositorySettingsPluginsInfo>((acc, [key, item]) => {
    const entry = toRecord(item);
    if (!entry) {
      return acc;
    }

    acc[key] = {
      ...entry,
      use: typeof entry.use === 'boolean' ? entry.use : undefined,
    };
    return acc;
  }, {});
};

const extractSourceData = async (projectId: number): Promise<RepositorySettingsSource> => {
  const response = await getGitProjectsProjectId(getApiClient(), {
    pathParams: {
      projectId,
    },
  });

  const result = toRecord(response.result);
  const project = toRecord(result?.project);
  const status = toRecord(result?.status);
  const statusProject = toRecord(status?.gitProject);
  const pluginsInfo = normalizePluginsInfo(statusProject?.pluginsInfo);
  const pmsInfo = toRecord(statusProject?.pmsInfo);

  return {
    projectName: normalizeOptionalText(project?.name)
      ?? normalizeOptionalText(statusProject?.projectNm)
      ?? String(projectId),
    repositoryPath: normalizeOptionalText(project?.path_with_namespace),
    defaultBranch: normalizeOptionalText(project?.default_branch),
    groupId: normalizeOptionalText(statusProject?.groupId),
    groupNm: normalizeOptionalText(statusProject?.groupNm),
    parentGroupId: normalizeOptionalText(statusProject?.parentGroupId),
    parentGroupNm: normalizeOptionalText(statusProject?.parentGroupNm),
    branchCnt: toNumber(result?.branchCnt) ?? toNumber(statusProject?.branchCnt),
    commitCnt: toNumber(result?.commitCnt) ?? toNumber(statusProject?.commitCnt),
    createUserId: normalizeOptionalText(statusProject?.createUserId),
    createDttm: normalizeOptionalText(statusProject?.createDttm),
    updateUserId: normalizeOptionalText(statusProject?.updateUserId),
    updateDttm: normalizeOptionalText(statusProject?.updateDttm),
    pluginsInfo,
    pmsInfo,
  };
};

const findExistingPluginKey = (
  sourcePluginsInfo: RepositorySettingsPluginsInfo | undefined,
  aliases: string[],
) => {
  const normalizedAliases = new Set(aliases.map(normalizePluginKey));
  return Object.keys(sourcePluginsInfo ?? {}).find((key) => normalizedAliases.has(normalizePluginKey(key)));
};

const resolveSelectedApis = (
  pluginsInfo: RepositorySettingsPluginsInfo | undefined,
): RepoSettingsEditScreenIntegrationApiKey[] => {
  const normalizedEnabledKeys = new Set(
    Object.entries(pluginsInfo ?? {})
      .filter(([, value]) => hasEnabledSettingValue(value))
      .map(([key]) => normalizePluginKey(key)),
  );

  return SETTINGS_API_DEFINITIONS
    .filter((definition) => definition.aliases.some((alias) => normalizedEnabledKeys.has(normalizePluginKey(alias))))
    .map((definition) => definition.key);
};

const resolveMattermostChannelsForEdit = (
  pluginsInfo: RepositorySettingsPluginsInfo | undefined,
): RepoSettingsEditScreenMattermostChannel[] => {
  const mattermostKey = findExistingPluginKey(pluginsInfo, ['mattermost']);
  const mattermostRecord = mattermostKey ? toRecord(pluginsInfo?.[mattermostKey]) : undefined;
  const items = Array.isArray(mattermostRecord?.data)
    ? mattermostRecord.data
    : Array.isArray(mattermostRecord?.mattermostList)
      ? mattermostRecord.mattermostList
      : mattermostRecord?.data && typeof mattermostRecord.data === 'object'
        ? [mattermostRecord.data]
        : mattermostRecord?.mattermostList && typeof mattermostRecord.mattermostList === 'object'
          ? [mattermostRecord.mattermostList]
          : [];

  const seen = new Set<string>();

  return toRecordArray(items).reduce<RepoSettingsEditScreenMattermostChannel[]>((acc, item, index) => {
    const channelType = normalizeSettingsChannelType(item.type);
    const channelId = normalizeOptionalText(item.mattermostId) ?? normalizeOptionalText(item.channelId);
    if (!channelType || !channelId || seen.has(`${channelType}:${channelId}`)) {
      return acc;
    }

    seen.add(`${channelType}:${channelId}`);
    acc.push({
      key: `mattermost-${index + 1}`,
      channelType,
      channelId,
      verified: true,
    });
    return acc;
  }, []);
};

const resolveMattermostChannelsForRead = (
  pluginsInfo: RepositorySettingsPluginsInfo | undefined,
): RepoSettingsScreenMattermostChannel[] => {
  return resolveMattermostChannelsForEdit(pluginsInfo).map((item, index) => ({
    key: item.key || `mattermost-read-${index + 1}`,
    channelType: item.channelType ?? '',
    channelId: item.channelId,
  }));
};

const buildMattermostPluginData = (
  channels: RepoSettingsEditScreenSubmitValues['mattermostChannels'],
) => {
  const seen = new Set<string>();

  return channels.reduce<RepositorySettingsMattermostListItem[]>((acc, item) => {
    const channelType = normalizeSettingsChannelType(item.channelType);
    const channelId = item.channelId.trim();

    if (!item.verified || !channelType || !channelId || seen.has(`${channelType}:${channelId}`)) {
      return acc;
    }

    seen.add(`${channelType}:${channelId}`);
    acc.push({
      type: channelType,
      mattermostId: channelId,
    });
    return acc;
  }, []);
};

const buildProjectPluginUpdateBody = (
  projectId: string,
  values: RepoSettingsEditScreenSubmitValues,
): RepositorySettingsProjectPluginUpdateBody => {
  const selectedPluginKeys = new Set(
    (values.integrationEnabled ? values.selectedApis : [])
      .map((key) => SETTINGS_API_DEFINITIONS.find((definition) => definition.key === key))
      .filter((definition): definition is (typeof SETTINGS_API_DEFINITIONS)[number] => Boolean(definition))
      .map((definition) => definition.canonicalPluginKey),
  );

  return {
    common: {
      projectId,
    },
    rinoSec: {
      use: selectedPluginKeys.has('rinoSec'),
    },
    bxmCheck: {
      use: selectedPluginKeys.has('bxmCheck'),
    },
    mattermost: {
      use: selectedPluginKeys.has('mattermost'),
      mattermostList: selectedPluginKeys.has('mattermost')
        ? buildMattermostPluginData(values.mattermostChannels)
        : [],
    },
    aiAssistants: {
      use: selectedPluginKeys.has('aiAssistants'),
    },
  };
};

export async function loadRepositorySettingsScreenData(
  context: RepositorySettingsRouteContext,
): Promise<RepoSettingsScreenData> {
  const source = await extractSourceData(context.projectId);
  const repositoryPath = source.repositoryPath
    ?? resolveRepositoryPath(context.mainCode, context.subCode, context.repoCode);
  const currentBranch = context.branch?.trim() || source.defaultBranch || '';
  const selectedApis = resolveSelectedApis(source.pluginsInfo);

  return {
    repositoryName: source.projectName || context.repoCode,
    repositoryPath,
    currentBranch,
    internalIntegration: {
      enabled: selectedApis.length > 0,
      apiItems: SETTINGS_API_DEFINITIONS.map((definition) => {
        const presentation = getRepositoryIntegrationPresentation(definition.canonicalPluginKey);

        return {
          key: definition.key,
          label: definition.key,
          checked: selectedApis.includes(definition.key),
          tooltipKey: presentation.tooltipKey,
        };
      }),
      mattermostChannels: resolveMattermostChannelsForRead(source.pluginsInfo),
    },
  };
}

export async function loadRepositorySettingsEditData(
  context: RepositorySettingsRouteContext,
): Promise<RepositorySettingsEditLoadResult> {
  const source = await extractSourceData(context.projectId);
  const repositoryPath = source.repositoryPath
    ?? resolveRepositoryPath(context.mainCode, context.subCode, context.repoCode);
  const currentBranch = context.branch?.trim() || source.defaultBranch || '';

  return {
    data: {
      repositoryName: source.projectName || context.repoCode,
      repositoryPath,
      currentBranch,
      initialValues: {
        integrationEnabled: resolveSelectedApis(source.pluginsInfo).length > 0,
        selectedApis: resolveSelectedApis(source.pluginsInfo),
        mattermostChannels: resolveMattermostChannelsForEdit(source.pluginsInfo),
      },
    },
    context: {
      projectId: String(context.projectId),
    },
  };
}

export async function submitRepositorySettingsEdit(
  input: {
    context: RepositorySettingsEditContext;
    values: RepoSettingsEditScreenSubmitValues;
  },
): Promise<void> {
  const normalizedProjectId = toNumber(input.context.projectId);
  if (!normalizedProjectId || normalizedProjectId <= 0) {
    throw new Error(clientFeedback('repoId'));
  }

  await updateGitProjectsProjectId(getApiClient(), {
    pathParams: {
      projectId: normalizedProjectId,
    },
    body: buildProjectPluginUpdateBody(
      String(normalizedProjectId),
      input.values,
    ) as unknown as Parameters<typeof updateGitProjectsProjectId>[1]['body'],
  });
}
