import type { PmsProjectItem } from '@/services/pms-api';

type ProjectOptionLabelSource = Pick<PmsProjectItem, 'pmsId'> & {
  pmsName?: string;
  pmsCode?: string;
};

export const resolveProjectOptionLabel = (project: ProjectOptionLabelSource) =>
  project.pmsName?.trim() || project.pmsCode?.trim() || `PMS-${project.pmsId}`;
