import type { TranslationValues } from 'next-intl';
import type { PmsTicketDetailResource } from '@/services/pms-ticket-detail-api';
import {
  buildProjectTicketDetailPanelDataFromPmsTicketResource,
} from '@/components/projects/project-ticket-detail-panel/model';

type TranslationFn = (key: string, values?: TranslationValues) => string;
type ResolvedTicketAssignee = {
  name: string;
  avatarSrc?: string;
};

type BuildProjectMilestoneBrowserTicketDetailPanelDataFromPmsOptions = {
  resource: PmsTicketDetailResource;
  tDetail: TranslationFn;
  tMilestoneDetail: TranslationFn;
  tCommon: TranslationFn;
  now?: Date;
  resolvedUserById?: Map<string, ResolvedTicketAssignee>;
};

export const buildProjectMilestoneBrowserTicketDetailPanelDataFromPms = (
  options: BuildProjectMilestoneBrowserTicketDetailPanelDataFromPmsOptions,
) => {
  return buildProjectTicketDetailPanelDataFromPmsTicketResource(options);
};
