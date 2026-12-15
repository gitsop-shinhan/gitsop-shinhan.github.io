import type { TranslationValues } from 'next-intl';
import dayjs from 'dayjs';
import type {
  ProjectEditMemberOption,
  ProjectEditScreenData,
  ProjectEditScreenFormValues,
} from '@/components/projects/project-edit-screen/types';
import { formatDateOnlyWithDots } from '@/lib/utils/date';
import { resolveAvatarUrlFromProfileValue } from '@/lib/utils/user-profile-avatar';
import {
  fetchMgntUserDetailsByUserIds,
  searchMgntUserOptions,
  type MgntUserDetail,
} from '@/services/mgnt-user-api';
import {
  addPmsProjectMembers,
  fetchPmsProjectDetail,
  fetchPmsProjectMembers,
  removePmsProjectMember,
  type PmsProjectMemberItem,
  type PmsProjectRequestDetail,
  updatePmsProjectRequest,
} from '@/services/pms-api';
import { toDateYmd } from '@/lib/projects/pms-form-helpers';

type TranslationFn = (key: string, values?: TranslationValues) => string;

const formatMetaDate = (value?: string) => {
  const formatted = formatDateOnlyWithDots(value);
  return formatted === '-' ? undefined : formatted;
};

const normalizeProjectEditMemberIds = (values?: string[]) => {
  return Array.from(new Set((values ?? []).map((value) => value.trim()).filter(Boolean)));
};

export const fetchProjectEditDetail = async (pmsId: number) => {
  return fetchPmsProjectDetail(pmsId);
};

export const fetchProjectEditMembers = async (pmsId: number) => {
  return fetchPmsProjectMembers(pmsId);
};

export const fetchProjectEditMemberSearchOptions = async (keyword: string) => {
  return searchMgntUserOptions(keyword);
};

export const fetchProjectEditMemberDetails = async (userIds: string[]) => {
  return fetchMgntUserDetailsByUserIds(userIds);
};

export const buildProjectEditSelectedMembers = (
  members: PmsProjectMemberItem[],
  memberDetails: MgntUserDetail[],
): ProjectEditMemberOption[] => {
  const memberDetailMap = new Map(
    memberDetails.map((memberDetail) => [memberDetail.lookupUserId, memberDetail]),
  );

  return members.flatMap((member) => {
    const memberDetail = memberDetailMap.get(member.userId);
    if (!memberDetail) {
      return [];
    }

    return [{
      value: member.userId,
      label: memberDetail.userNm,
      secondaryLabel: memberDetail.userId,
      avatarSrc: resolveAvatarUrlFromProfileValue(memberDetail.userProfiles),
    }];
  });
};

export const buildProjectEditMemberSearchOptions = (members: Awaited<ReturnType<typeof searchMgntUserOptions>>): ProjectEditMemberOption[] => {
  return members.map((member) => ({
    value: member.value,
    label: member.userNm || member.label,
    secondaryLabel: member.value,
    avatarSrc: resolveAvatarUrlFromProfileValue(member.userProfiles),
  }));
};

export const resolveProjectEditErrorMessage = (input: {
  detailError?: unknown;
  memberError?: unknown;
  memberSearchError?: unknown;
  tEdit: TranslationFn;
}) => {
  const error = input.detailError
    ?? input.memberError
    ?? input.memberSearchError;

  if (error instanceof Error) {
    return error.message;
  }

  return undefined;
};

export const buildProjectEditScreenData = (input: {
  detail?: PmsProjectRequestDetail;
  detailHref: string;
  errorMessage?: string;
  isProjectMemberSearching: boolean;
  isSelectedMembersLoading: boolean;
  memberSearchOptions: ProjectEditMemberOption[];
  organizationCode: string;
  pmsId: number;
  selectedMemberIds: string[];
  selectedMembers: ProjectEditMemberOption[];
  tEdit: TranslationFn;
  tNav: TranslationFn;
  title: string;
}): ProjectEditScreenData => {
  const createdAtLabel = formatMetaDate(input.detail?.createdAt);
  const updatedAtLabel = formatMetaDate(input.detail?.updatedAt);
  const metaItems = [
    createdAtLabel
      ? input.tEdit('metaCreated', { date: createdAtLabel })
      : undefined,
    updatedAtLabel
      ? input.tEdit('metaUpdated', { date: updatedAtLabel })
      : undefined,
  ].filter((item): item is string => Boolean(item));

  return {
    breadcrumbItems: [
      {
        label: input.tNav('projects'),
        href: `/og/${input.organizationCode}/projects`,
      },
      {
        label: input.title,
        href: input.detailHref,
      },
      {
        label: input.tEdit('title'),
      },
    ],
    title: input.title,
    metaItems,
    memberSearchOptions: input.memberSearchOptions,
    selectedMembers: input.selectedMembers,
    isSelectedMembersLoading: input.isSelectedMembersLoading,
    initialValues: {
      projectId: input.detail?.pmsCode || `PMS-${input.pmsId}`,
      projectStartDate: input.detail?.startDate && input.detail.startDate !== '-'
        ? dayjs(input.detail.startDate)
        : undefined,
      projectEndDate: input.detail?.endDate && input.detail.endDate !== '-'
        ? dayjs(input.detail.endDate)
        : undefined,
      projectDescription: input.detail?.description || '',
      projectMembers: input.selectedMemberIds,
      useMattermost: input.detail?.useMattermost ?? true,
    },
    isProjectMemberSearching: input.isProjectMemberSearching,
    errorMessage: input.errorMessage,
  };
};

export const submitProjectEdit = async (input: {
  currentMembers: PmsProjectMemberItem[];
  detail?: PmsProjectRequestDetail;
  pmsId: number;
  values: ProjectEditScreenFormValues;
}) => {
  const currentMemberIds = normalizeProjectEditMemberIds(
    input.currentMembers.map((member) => member.userId),
  );
  const nextMemberIds = normalizeProjectEditMemberIds(input.values.projectMembers);
  const addedMemberIds = nextMemberIds.filter((userId) => !currentMemberIds.includes(userId));
  const removedMemberIds = currentMemberIds.filter((userId) => !nextMemberIds.includes(userId));

  await Promise.all([
    updatePmsProjectRequest({
      pmsId: input.pmsId,
      startDate: toDateYmd(input.values.projectStartDate),
      endDate: toDateYmd(input.values.projectEndDate),
      description: input.values.projectDescription?.trim() || undefined,
      linkedPms: input.detail?.linkedPms,
      useMattermost: Boolean(input.values.useMattermost),
      templateId: input.detail?.templateId,
    }),
    addedMemberIds.length > 0
      ? addPmsProjectMembers({ pmsId: input.pmsId, userIds: addedMemberIds })
      : Promise.resolve(),
    ...removedMemberIds.map((userId) => removePmsProjectMember(input.pmsId, userId)),
  ]);
};
