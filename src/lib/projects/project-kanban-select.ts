import { resolveProjectOptionLabel } from './project-display';

export type ProjectKanbanSelectOption = {
  key: string;
  label: string;
};

export const buildProjectSelectOptions = (
  projects: Array<{
    pmsId: number;
    pmsName?: string;
    pmsCode?: string;
  }>,
): ProjectKanbanSelectOption[] => {
  return projects.map((project) => ({
    key: String(project.pmsId),
    label: resolveProjectOptionLabel(project),
  }));
};

export const resolveProjectSelectValue = (
  selectedProjectKey: string,
  noProjectKey = '__none__',
): string | undefined => {
  const normalized = selectedProjectKey.trim();
  if (!normalized || normalized === noProjectKey) {
    return undefined;
  }

  return normalized;
};
