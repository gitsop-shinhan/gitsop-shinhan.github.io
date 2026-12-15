export type RepositoryInternalIntegrationPanelOption = {
  value: string;
  label: string;
};

export type RepositoryInternalIntegrationPanelApiItem = {
  key: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  tooltip?: string;
};

export type RepositoryInternalIntegrationPanelHelperTone =
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger';

export type RepositoryInternalIntegrationPanelStatusIcon = 'none' | 'success' | 'error';

export type RepositoryInternalIntegrationPanelMattermostRow = {
  id: string;
  channelType?: string;
  channelId: string;
  channelTypeInvalid?: boolean;
  channelTypeHelperText?: string;
  channelTypeHelperTone?: RepositoryInternalIntegrationPanelHelperTone;
  channelIdInvalid?: boolean;
  helperText?: string;
  helperTone?: RepositoryInternalIntegrationPanelHelperTone;
  lookupButtonLabel: string;
  lookupLoading?: boolean;
  lookupDisabled?: boolean;
  fieldsDisabled?: boolean;
  statusIcon?: RepositoryInternalIntegrationPanelStatusIcon;
};

export type RepositoryInternalIntegrationPanelMattermostConfig = {
  apiKey: string;
  channelTypeLabel: string;
  channelIdLabel: string;
  channelTypePlaceholder?: string;
  channelIdPlaceholder?: string;
  channelTypeOptions: RepositoryInternalIntegrationPanelOption[];
  rows: RepositoryInternalIntegrationPanelMattermostRow[];
  addChannelButtonLabel: string;
  addChannelButtonDisabled?: boolean;
};

export type RepositoryInternalIntegrationPanelData = {
  mode?: 'edit' | 'view';
  panelTitle: string;
  panelDescription?: string;
  disabled?: boolean;
  apiItems: RepositoryInternalIntegrationPanelApiItem[];
  mattermost?: RepositoryInternalIntegrationPanelMattermostConfig;
};

export type RepositoryInternalIntegrationPanelActions = {
  onApiToggle?: (key: string, checked: boolean) => void;
  onMattermostChannelTypeChange?: (rowId: string, value?: string) => void;
  onMattermostChannelIdChange?: (rowId: string, value: string) => void;
  onMattermostLookup?: (rowId: string) => void;
  onAddMattermostChannel?: () => void;
};
