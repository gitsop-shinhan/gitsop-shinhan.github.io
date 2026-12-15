import type { TranslationValues } from 'next-intl';
import type {
  ProjectDetailMemberItem,
  ProjectDetailScreenData,
} from '@/components/projects/project-detail-screen/types';
import { getProjectRoleLabel, getProjectRoleOptions } from '@/lib/constants/auth';
import {
  fetchMgntUserDetailsByUserIds,
  type MgntUserDetail,
} from '@/services/mgnt-user-api';
import {
  fetchItbpiProjectMappings,
  fetchItbpiProjectMembers,
  type ItbpiProjectMappingItem,
} from '@/services/itbpi-project-api';
import {
  buildProjectDetailMetaItems,
  resolveProjectDetailCreatedByName,
} from '@/lib/projects/project-detail-meta';
import {
  addPmsProjectMembers,
  fetchPmsProjectDetail,
  fetchPmsProjectMembers,
  removePmsProjectMember,
  type PmsProjectMemberItem,
  type PmsProjectRequestDetail,
  updatePmsProjectRequest,
} from '@/services/pms-api';
import { resolveAvatarUrlFromProfileValue } from '@/lib/utils/user-profile-avatar';

type TranslationFn = (key: string, values?: TranslationValues) => string;

export const PROJECT_DETAIL_ITBPI_MAPPING_NOT_FOUND_ERROR = 'PROJECT_DETAIL_ITBPI_MAPPING_NOT_FOUND';

const normalizeProjectCodeKey = (value?: string) => {
  return value?.trim().toUpperCase() ?? '';
};

const normalizeProjectDateValue = (value?: string) => {
  const normalized = value?.trim();
  if (!normalized || normalized === '-') {
    return undefined;
  }
  return normalized;
};

const normalizeUserIds = (values: string[]) => {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
};

export const isProjectDetailGitGeneratedCode = (projectCode?: string) => {
  return normalizeProjectCodeKey(projectCode).startsWith('G');
};

export const resolveProjectDetailHeaderActionType = (input: {
  isManager: boolean;
  projectCode?: string;
}): ProjectDetailScreenData['headerActionType'] => {
  if (isProjectDetailGitGeneratedCode(input.projectCode)) {
    return input.isManager ? 'edit' : 'none';
  }

  return 'syncItbpi';
};

export const findProjectDetailItbpiMappingByProjectCode = (
  projectCode: string,
  mappings: ItbpiProjectMappingItem[],
) => {
  const normalizedProjectCode = normalizeProjectCodeKey(projectCode);
  if (!normalizedProjectCode) {
    return undefined;
  }

  return mappings.find((mapping) => (
    normalizeProjectCodeKey(mapping.projectCode) === normalizedProjectCode
  ));
};

export const resolveProjectDetailSyncedDateRange = (input: {
  detail: Pick<PmsProjectRequestDetail, 'startDate' | 'endDate'>;
  mapping: Pick<ItbpiProjectMappingItem, 'projectStartDate' | 'projectEndDate'>;
}) => {
  const currentStartDate = normalizeProjectDateValue(input.detail.startDate);
  const currentEndDate = normalizeProjectDateValue(input.detail.endDate);
  const mappedStartDate = normalizeProjectDateValue(input.mapping.projectStartDate);
  const mappedEndDate = normalizeProjectDateValue(input.mapping.projectEndDate);

  return {
    startDate: mappedStartDate ?? currentStartDate,
    endDate: mappedEndDate ?? currentEndDate,
  };
};

export const buildProjectDetailMemberSyncDiff = (input: {
  currentMembers: Array<Pick<PmsProjectMemberItem, 'userId'>>;
  nextUserIds: string[];
}) => {
  const currentMemberIds = normalizeUserIds(input.currentMembers.map((member) => member.userId));
  const nextMemberIds = normalizeUserIds(input.nextUserIds);

  return {
    addedMemberIds: nextMemberIds.filter((userId) => !currentMemberIds.includes(userId)),
    removedMemberIds: currentMemberIds.filter((userId) => !nextMemberIds.includes(userId)),
  };
};

export const fetchProjectDetailProject = async (pmsId: number) => {
  return fetchPmsProjectDetail(pmsId);
};

export const fetchProjectDetailMembers = async (pmsId: number) => {
  return fetchPmsProjectMembers(pmsId);
};

export const fetchProjectDetailMemberDetails = async (userIds: string[]) => {
  return fetchMgntUserDetailsByUserIds(userIds);
};

export const syncProjectDetailFromItbpi = async (input: {
  detail: PmsProjectRequestDetail;
  currentMembers: PmsProjectMemberItem[];
}) => {
  const projectCode = input.detail.pmsCode.trim();
  const mappings = await fetchItbpiProjectMappings();
  const mapping = findProjectDetailItbpiMappingByProjectCode(projectCode, mappings);

  if (!mapping) {
    throw new Error(PROJECT_DETAIL_ITBPI_MAPPING_NOT_FOUND_ERROR);
  }

  const itbpiMembers = await fetchItbpiProjectMembers(projectCode);
  const { startDate, endDate } = resolveProjectDetailSyncedDateRange({
    detail: input.detail,
    mapping,
  });
  const { addedMemberIds, removedMemberIds } = buildProjectDetailMemberSyncDiff({
    currentMembers: input.currentMembers,
    nextUserIds: itbpiMembers.map((member) => member.userId),
  });

  await Promise.all([
    updatePmsProjectRequest({
      pmsId: input.detail.pmsId,
      startDate,
      endDate,
      description: input.detail.description,
      linkedPms: input.detail.linkedPms,
      useMattermost: input.detail.useMattermost,
      templateId: input.detail.templateId,
    }),
    addedMemberIds.length > 0
      ? addPmsProjectMembers({ pmsId: input.detail.pmsId, userIds: addedMemberIds })
      : Promise.resolve(),
    ...removedMemberIds.map((userId) => removePmsProjectMember(input.detail.pmsId, userId)),
  ]);
};

export const buildProjectDetailMemberItems = (
  members: PmsProjectMemberItem[],
  memberDetails: MgntUserDetail[],
): ProjectDetailMemberItem[] => {
  const memberDetailMap = new Map(
    memberDetails.map((memberDetail) => [memberDetail.lookupUserId, memberDetail]),
  );

  return members.flatMap((member) => {
    const memberDetail = memberDetailMap.get(member.userId);
    return [{
      key: `${member.userId}-${member.role}`,
      name: memberDetail?.userNm || member.userNm || member.userId,
      userId: memberDetail?.userId || member.userId,
      avatarSrc: resolveAvatarUrlFromProfileValue(memberDetail?.userProfiles),
      role: member.role,
      roleLabel: getProjectRoleLabel(member.role),
    }];
  });
};

export const filterProjectDetailMembers = (input: {
  memberItems: ProjectDetailMemberItem[];
  memberSearchKeyword: string;
  selectedMemberRole: string;
}) => {
  const normalizedSearchKeyword = input.memberSearchKeyword.trim().toLowerCase();

  return input.memberItems.filter((member) => {
    if (input.selectedMemberRole !== 'all' && member.role !== input.selectedMemberRole) {
      return false;
    }

    if (!normalizedSearchKeyword) {
      return true;
    }

    return [
      member.name,
      member.userId,
      member.roleLabel ?? member.role,
    ].some((field) => field.toLowerCase().includes(normalizedSearchKeyword));
  });
};

export const buildProjectDetailMemberRoleOptions = (
  members: PmsProjectMemberItem[],
  tDetail: TranslationFn,
) => {
  const roleOptions = getProjectRoleOptions(
    members.map((member) => ({
      userRoleCode: member.role,
    })),
    { includeKnownRoles: true },
  );

  return [
    { value: 'all', label: tDetail('memberRoleAll') },
    ...roleOptions,
  ];
};

const resolveErrorMessage = (
  error: unknown,
  fallbackMessage?: string,
) => {
  if (error instanceof Error) {
    return error.message;
  }

  return fallbackMessage;
};

export const resolveProjectDetailErrorState = (input: {
  detailError?: unknown;
  memberDetailError?: unknown;
  memberError?: unknown;
  tDetail: TranslationFn;
}) => {
  return {
    pageErrorMessage: resolveErrorMessage(
      input.detailError,
      input.detailError ? input.tDetail('loadFailed') : undefined,
    ),
    memberErrorMessage: resolveErrorMessage(
      input.memberError,
      input.memberDetailError ? input.tDetail('memberLoadFailed') : undefined,
    ) ?? resolveErrorMessage(
      input.memberDetailError,
      input.memberDetailError ? input.tDetail('memberLoadFailed') : undefined,
    ),
  };
};

export const buildProjectDetailScreenData = (input: {
  detail?: PmsProjectRequestDetail;
  errorMessage?: string;
  filteredMembers: ProjectDetailMemberItem[];
  isManager: boolean;
  isMemberLoading: boolean;
  memberCount: number;
  memberErrorMessage?: string;
  memberRoleOptions: ProjectDetailScreenData['memberRoleOptions'];
  memberSearchValue: string;
  organizationCode: string;
  pmsId: number;
  selectedMemberRole: string;
  headerActionType?: ProjectDetailScreenData['headerActionType'];
  isSyncingFromItbpi?: boolean;
  creatorUserName?: string;
  hasMoreMembers?: boolean;
  tDetail: TranslationFn;
  tCommon: (key: string, params?: Record<string, number>) => string;
  tNav: TranslationFn;
  title: string;
}): ProjectDetailScreenData => {
  return {
    breadcrumbItems: [
      {
        label: input.tNav('projects'),
      },
      {
        label: input.tNav('projectList'),
        href: `/og/${input.organizationCode}/projects`,
      },
      {
        label: input.detail?.pmsCode || `PMS-${input.pmsId}`,
      },
    ],
    title: input.title,
    projectCode: input.detail?.pmsCode || `PMS-${input.pmsId}`,
    pmsIdLabel: `PMS ID: ${input.detail?.pmsId ?? input.pmsId}`,
    pmsIdValue: String(input.detail?.pmsId ?? input.pmsId),
    metaItems: buildProjectDetailMetaItems({
      createdByName: resolveProjectDetailCreatedByName({
        createdByUserId: input.detail?.requesterId,
        creatorUserName: input.creatorUserName,
      }),
      createdAt: input.detail?.createdAt,
      updatedAt: input.detail?.updatedAt,
      tCommon: input.tCommon,
      tDetail: input.tDetail,
      metaValueKey: 'date',
    }),
    canEdit: input.isManager,
    headerActionType: input.headerActionType ?? 'none',
    isSyncingFromItbpi: input.isSyncingFromItbpi ?? false,
    infoItems: [
      {
        label: input.tDetail('projectIdLabel'),
        value: input.detail?.pmsCode || `PMS-${input.pmsId}`,
      },
      {
        label: input.tDetail('projectStartDateLabel'),
        value: input.detail?.startDate && input.detail.startDate !== '-'
          ? input.detail.startDate
          : '-',
      },
      {
        label: input.tDetail('projectEndDateLabel'),
        value: input.detail?.endDate && input.detail.endDate !== '-'
          ? input.detail.endDate
          : '-',
      },
    ],
    description: input.detail?.description || '',
    selectedMemberRole: input.selectedMemberRole,
    memberRoleOptions: input.memberRoleOptions,
    memberSearchValue: input.memberSearchValue,
    memberCount: input.memberCount,
    memberErrorMessage: input.memberErrorMessage,
    members: input.filteredMembers,
    isMemberLoading: input.isMemberLoading,
    hasMoreMembers: input.hasMoreMembers ?? false,
    errorMessage: input.errorMessage,
  };
};
