import { mockProjectMilestoneBrowserTicketDetailPanelData } from '@/components/projects/project-milestone-browser-screen/fixture';
import type { ProjectMilestoneTicketDetailScreenData } from './types';

export const mockProjectMilestoneTicketDetailScreenData: ProjectMilestoneTicketDetailScreenData = {
  breadcrumbItems: [
    { label: '프로젝트', href: '/og/Gitlab/projects' },
    { label: '티켓 목록', href: '/og/Gitlab/projects/tasks' },
    { label: mockProjectMilestoneBrowserTicketDetailPanelData.title },
  ],
  panel: mockProjectMilestoneBrowserTicketDetailPanelData,
};
