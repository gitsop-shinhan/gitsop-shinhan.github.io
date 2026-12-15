import type { PmsProjectItem } from '@/services/pms-api';

type ProjectOptionLabelSource = Pick<PmsProjectItem, 'pmsId'> & {
  pmsName?: string;
  pmsCode?: string;
};

export const resolveProjectOptionLabel = (project: ProjectOptionLabelSource) => {
  const projectName = project.pmsName?.trim();
  const projectCode = project.pmsCode?.trim();

  if (projectName && projectCode && projectName !== projectCode) {
    return `${projectName} (${projectCode})`;
  }

  return projectName || projectCode || `PMS-${project.pmsId}`;
};
