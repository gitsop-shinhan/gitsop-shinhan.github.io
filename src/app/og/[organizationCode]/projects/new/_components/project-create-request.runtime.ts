import type { TranslationValues } from 'next-intl';
import type {
  ProjectCreateRequestFormValues,
  ProjectCreateRequestScreenData,
  ProjectMemberOption,
} from '@/components/projects/project-create-request-screen/types';
import { resolveAvatarUrlFromProfileValue } from '@/lib/utils/user-profile-avatar';
import {
  toDateYmd,
  toTrimmedText,
} from '@/lib/projects/pms-form-helpers';
import {
  checkPmsCodeAvailability,
  createPmsProject,
  fetchPmsTemplates,
  type PmsTemplateItem,
} from '@/services/pms-api';
import {
  fetchItbpiProjectMappings,
  fetchItbpiProjectMembers,
  type ItbpiProjectMappingItem,
  type ItbpiProjectMemberItem,
} from '@/services/itbpi-project-api';
import { searchMgntUserOptions } from '@/services/mgnt-user-api';

type TranslationFn = (key: string, values?: TranslationValues) => string;

const normalizeProjectIdInput = (value: string) => {
  return value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
};

const toProjectMemberOption = (member: ItbpiProjectMemberItem): ProjectMemberOption => ({
  value: member.userId,
  label: member.deptNm ? `${member.userNm} (${member.deptNm})` : member.userNm,
  userNm: member.userNm,
  ...(member.deptNm ? { deptNm: member.deptNm } : {}),
  ...(resolveAvatarUrlFromProfileValue(member.userProfiles)
    ? { avatarSrc: resolveAvatarUrlFromProfileValue(member.userProfiles) }
    : {}),
});

const toProjectMemberSearchOption = (
  member: Awaited<ReturnType<typeof searchMgntUserOptions>>[number],
): ProjectMemberOption => ({
  value: member.value,
  label: member.label,
  userNm: member.userNm,
  ...(member.deptNm ? { deptNm: member.deptNm } : {}),
  ...(resolveAvatarUrlFromProfileValue(member.userProfiles)
    ? { avatarSrc: resolveAvatarUrlFromProfileValue(member.userProfiles) }
    : {}),
});

const mergeProjectMemberOptions = (...collections: ProjectMemberOption[][]): ProjectMemberOption[] => {
  const mergedOptions = new Map<string, ProjectMemberOption>();

  for (const collection of collections) {
    for (const option of collection) {
      if (!option.value || mergedOptions.has(option.value)) {
        continue;
      }

      mergedOptions.set(option.value, option);
    }
  }

  return Array.from(mergedOptions.values());
};

const padTwoDigits = (value: number) => String(value).padStart(2, '0');

export const fetchProjectCreateTemplates = async () => {
  return fetchPmsTemplates();
};

export const fetchProjectCreateItbpiProjects = async () => {
  return fetchItbpiProjectMappings();
};

export const fetchProjectCreateMemberSearchOptions = async (keyword: string) => {
  return searchMgntUserOptions(keyword);
};

export const buildProjectCreateKanbanTemplateOptions = (templates: PmsTemplateItem[]) => {
  return templates
    .filter((template) => template.templateId > 0 && template.name)
    .map((template) => ({
      value: String(template.templateId),
      label: template.name,
    }));
};

export const buildProjectCreateProjectMemberOptions = (input: {
  memberSearchKeyword: string;
  prefilledProjectMemberOptions: ProjectMemberOption[];
  searchedProjectMemberOptions: Awaited<ReturnType<typeof searchMgntUserOptions>>;
}) => {
  return mergeProjectMemberOptions(
    input.prefilledProjectMemberOptions,
    input.memberSearchKeyword.trim()
      ? input.searchedProjectMemberOptions.map(toProjectMemberSearchOption)
      : [],
  );
};

export const generateProjectCreateProjectId = (generationCount: number) => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const hourMinuteToken = `${padTwoDigits(currentDate.getHours())}${padTwoDigits(currentDate.getMinutes())}`;
  const secondsToken = padTwoDigits((currentDate.getSeconds() + generationCount) % 100);

  return `G${year}-${hourMinuteToken}-${secondsToken}`;
};

export const buildProjectCreateScreenData = (input: {
  isItbpiProjectDisabled: boolean;
  isItbpiProjectLoading: boolean;
  isProjectMemberSearching: boolean;
  itbpiProjects: ItbpiProjectMappingItem[];
  kanbanTemplateOptions: ProjectCreateRequestScreenData['kanbanTemplateOptions'];
  organizationCode: string;
  projectMemberOptions: ProjectMemberOption[];
  tCreate: TranslationFn;
  tNav: TranslationFn;
}): ProjectCreateRequestScreenData => {
  return {
    breadcrumbItems: [
      {
        label: input.tNav('projects'),
      },
      {
        label: input.tNav('projectList'),
        href: `/og/${input.organizationCode}/projects`,
      },
      { label: input.tCreate('title') },
    ],
    itbpiProjectOptions: input.itbpiProjects.map((project) => ({
      value: project.projectCode,
      label: project.projectName,
      projectCode: project.projectCode,
      projectName: project.projectName,
      projectStartDate: project.projectStartDate,
      projectEndDate: project.projectEndDate,
    })),
    isItbpiProjectDisabled: input.isItbpiProjectDisabled,
    projectMemberOptions: input.projectMemberOptions,
    kanbanTemplateOptions: input.kanbanTemplateOptions,
    isItbpiProjectLoading: input.isItbpiProjectLoading,
    isProjectMemberSearching: input.isProjectMemberSearching,
    initialValues: {
      useMattermost: true,
    },
  };
};

export const checkProjectCreateProjectIdAvailability = async (input: {
  projectId: string;
  tCreate: TranslationFn;
}) => {
  const normalized = input.projectId.trim().toUpperCase();
  if (!normalized) {
    return {
      available: false,
      message: input.tCreate('messages.generateProjectIdNeeded'),
    };
  }

  const result = await checkPmsCodeAvailability({
    pmsCode: normalized,
  });

  if (!result.available) {
    return {
      available: false,
      normalizedProjectId: result.pmsCode,
      message: input.tCreate('messages.checkProjectIdDuplicate'),
    };
  }

  return {
    available: true,
    normalizedProjectId: result.pmsCode,
    message: input.tCreate('messages.checkProjectIdSuccess'),
  };
};

export const fetchProjectCreateItbpiProjectMembers = async (projectCode: string) => {
  const members = await fetchItbpiProjectMembers(projectCode.trim());
  const memberOptions = members.map(toProjectMemberOption);

  return {
    memberOptions,
    projectMemberValues: memberOptions.map((member) => member.value),
  };
};

export const submitProjectCreateRequest = async (values: ProjectCreateRequestFormValues) => {
  const normalizedProjectId = normalizeProjectIdInput(values.projectId ?? '');
  const templateIdNumber = Number(values.kanbanTemplate);
  const templateId = Number.isFinite(templateIdNumber) && templateIdNumber > 0
    ? templateIdNumber
    : undefined;
  const selectedMemberIds = (values.projectMembers ?? [])
    .map((userId) => userId.trim())
    .filter(Boolean);

  await createPmsProject({
    title: toTrimmedText(values.requestTitle) ?? '',
    content: toTrimmedText(values.requestContent),
    pmsName: toTrimmedText(values.projectName) ?? '',
    pmsCode: normalizedProjectId,
    description: toTrimmedText(values.projectDescription),
    startDate: toDateYmd(values.projectStartDate),
    endDate: toDateYmd(values.projectEndDate),
    linkedPms: Boolean(values.itbpiProject),
    useMattermost: Boolean(values.useMattermost),
    templateId,
    members: selectedMemberIds.map((userId) => ({ userId })),
  });
};
