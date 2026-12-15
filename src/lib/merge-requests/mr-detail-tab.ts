export const MR_DETAIL_TAB_QUERY_KEY = 'mrTab';

export const MR_DETAIL_TABS = ['overview', 'commits', 'pipelines', 'changes'] as const;

export type MRTabKey = (typeof MR_DETAIL_TABS)[number];

export const DEFAULT_MR_DETAIL_TAB: MRTabKey = 'overview';

export const normalizeMrDetailTab = (value?: string | null): MRTabKey => {
  if (!value) {
    return DEFAULT_MR_DETAIL_TAB;
  }

  return MR_DETAIL_TABS.includes(value as MRTabKey)
    ? (value as MRTabKey)
    : DEFAULT_MR_DETAIL_TAB;
};

export const isChangesMrDetailTab = (value?: string | null) =>
  normalizeMrDetailTab(value) === 'changes';
