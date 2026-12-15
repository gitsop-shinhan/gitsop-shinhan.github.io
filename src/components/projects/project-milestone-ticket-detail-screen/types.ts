import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import type { ProjectMilestoneBrowserTicketDetailPanelData } from '@/components/projects/project-milestone-browser-screen/types';

export interface ProjectMilestoneTicketDetailScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  panel?: ProjectMilestoneBrowserTicketDetailPanelData;
  errorMessage?: string;
}
