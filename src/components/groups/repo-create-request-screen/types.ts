export interface RepoCreateOption {
  value: string;
  label: string;
}

export type RepoCreateSubmitErrorCode =
  | 'repository_name_duplicate'
  | 'repository_name_check_failed';

export class RepoCreateSubmitError extends Error {
  readonly code: RepoCreateSubmitErrorCode;

  constructor(code: RepoCreateSubmitErrorCode, message: string) {
    super(message);
    this.name = 'RepoCreateSubmitError';
    this.code = code;
  }
}

export type RepoCreateApiOption = RepoCreateOption;

export interface RepoCreateRequestMattermostChannelValue {
  channelType?: 'user' | 'channel';
  channelId: string;
  verified?: boolean;
}

export interface RepoCreateRequestPluginInitialState {
  etcSettingsEnabled?: boolean;
  selectedEtcApis?: string[];
  mattermostChannels?: RepoCreateRequestMattermostChannelValue[];
}

export interface RepoCreateRequestFormValues {
  requestTitle: string;
  requestContent?: string;
  rootGroup?: string;
  subGroup?: string;
  projectName: string;
  language?: string;
  languageVersion?: string;
  framework?: string;
  etc?: string;
  deployEnv?: string;
  repository?: string;
  targetDir?: string;
  deployCluster?: string;
  cicdTool?: string;
  cicdId?: string;
  jenkinsJobs?: string[];
  etcApis?: string[];
  mattermostChannels?: RepoCreateRequestMattermostChannelValue[];
}

export interface RepoCreateRequestScreenData {
  initialValues?: Partial<RepoCreateRequestFormValues>;
  initialPluginState?: RepoCreateRequestPluginInitialState;
  rootGroupOptions: RepoCreateOption[];
  subGroupOptions: RepoCreateOption[];
  languageOptions: RepoCreateOption[];
  versionOptions: RepoCreateOption[];
  frameworkOptions: RepoCreateOption[];
  buildToolOptions: RepoCreateOption[];
  deployEnvOptions: RepoCreateOption[];
  registryOptions: RepoCreateOption[];
  clusterOptions: RepoCreateOption[];
  cicdToolOptions: RepoCreateOption[];
  jenkinsHostOptions: RepoCreateOption[];
  gitlabHostOptions: RepoCreateOption[];
  etcApiItems: RepoCreateApiOption[];
  isVersionFreeInput?: boolean;
  isFrameworkFreeInput?: boolean;
  isBuildToolFreeInput?: boolean;
  isCicdToolLoading?: boolean;
  isJenkinsHostLoading?: boolean;
  isGitlabHostLoading?: boolean;
  isEtcApiLoading?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string;
}
