import { fetchPmsMilestoneProjectResource, type PmsMilestoneProjectResource } from '@/services/pms-milestone-detail-api';
import {
  createPmsTicketDetailResource,
  fetchPmsTicketActivityData,
  type PmsTicketDetailResource,
} from '@/services/pms-ticket-detail-api';
import { fetchPmsProjects, type PmsProjectItem, type PmsTaskItem } from '@/services/pms-api';

const compareProjects = (left: PmsProjectItem, right: PmsProjectItem) => {
  return right.pmsId - left.pmsId;
};

export const fetchMilestoneBrowserProjects = async (): Promise<PmsProjectItem[]> => {
  return (await fetchPmsProjects('APPROVED'))
    .filter((project) => project.pmsId > 0)
    .sort(compareProjects);
};

export const fetchMilestoneBrowserProjectResource = async (
  pmsId: number,
): Promise<PmsMilestoneProjectResource> => {
  return fetchPmsMilestoneProjectResource(pmsId);
};

export const fetchMilestoneBrowserTicketDetailResource = async (input: {
  pmsId: number;
  projectResource: PmsMilestoneProjectResource;
  task: PmsTaskItem;
}): Promise<PmsTicketDetailResource> => {
  const activity = await fetchPmsTicketActivityData({
    taskId: input.task.taskId,
    project: input.projectResource.project,
    task: input.task,
  });

  return createPmsTicketDetailResource({
    routeContext: {
      pmsId: input.pmsId,
      taskId: input.task.taskId,
      mrInfoSeq: input.task.mrInfoSeq,
    },
    projectResource: input.projectResource,
    task: input.task,
    activity,
  });
};
