import type { AppIconName } from '@/components/common/icons';

export interface AppIconsScenario {
  primaryIcons: AppIconName[];
  extraIcons: AppIconName[];
  fallbackName: string;
}

export const appIconsScenarios: {
  happyPath: AppIconsScenario;
  emptyResult: AppIconsScenario;
  error: AppIconsScenario;
} = {
  happyPath: {
    primaryIcons: [
      'AlertOutlined',
      'DashboardOutlined',
      'EnterOutlined',
      'GoBackOutlined',
      'GoForwardOutlined',
      'SearchOutlined',
      'PlusOutlined',
      'DownOutlined',
      'CopyOutlined',
      'ShiIconHome',
      'ShiIconPeople',
      'ShiIconMenu',
      'ShiIconSettings',
    ],
    extraIcons: [
      'ShiIconArrowLeft',
      'ShiIconArrowRight',
      'ShiIconBook',
      'ShiIconFile',
      'ShiIconGitRepository',
      'ShiIconKey',
      'ShiIconMergeRequest',
      'ShiIconPullRequestClosedOutlined',
      'ShiIconShield',
      'ShiIconUpload',
      'FolderOpenOutlined',
      'FolderOutlined',
      'ShiIconFileList',
      'ShiIconCode',
      'ShiIconGitCommitLine',
      'ShiIconIssueLine',
      'ShiIconListFilter',
      'ShiIconPanelLeft',
      'ShiIconRocket',
      'ShiIconStarFilled',
      'ShiIconTimer',
      'ShiIconDiamond',
      'ReadFilled',
      'ShiIconMenuTree',
      'ShiIconUserCheck',
    ],
    fallbackName: 'UnknownIcon',
  },
  emptyResult: {
    primaryIcons: [],
    extraIcons: [],
    fallbackName: 'MissingIcon',
  },
  error: {
    primaryIcons: [
      'WarningOutlined',
      'CloseCircleOutlined',
      'InfoCircleFilled',
    ],
    extraIcons: [
      'ShiIconGitRepository',
      'ShiIconFileList',
      'ShiIconCircleDot',
      'ShiIconTestTubeDiagonal',
    ],
    fallbackName: 'BrokenIconName',
  },
};
