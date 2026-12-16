'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import { getApiClient, getGitGroups, getGitGroupsGroupId } from '@/services/apis';
import { searchMgntUserOptions, type MgntUserOption } from '@/services/mgnt-user-api';
import {
  deleteProjectMembers,
  fetchProjectMembers,
  replaceProjectMembers,
} from '@/services/project-members-api';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';
import { useUserRole } from '@/hooks/useUserRole';
import { getProjectRoleOptions } from '@/lib/constants/auth';

export interface GroupMember {
  userId: string;
  userNm: string;
  deptNm?: string;
  companyNm?: string;
  authCode?: string;
  userRoleCode?: string;
  userRoleCodeNm?: string;
}

type DeletedMemberToast = {
  memberName: string;
  groupName: string;
};

const decodePathParam = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const normalizeGroupName = (value?: string | null) => {
  return (value ?? '').trim().toLowerCase();
};

const withRequestTimeout = async <T,>(promise: Promise<T>, timeoutMs: number, timeoutMessage: string): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
    });

    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
};

const toGroupMember = (option: MgntUserOption): GroupMember => {
  return {
    userId: option.value,
    userNm: option.userNm,
    deptNm: option.deptNm,
    companyNm: option.companyNm,
    authCode: option.authCode,
    userRoleCode: option.userRoleCode,
    userRoleCodeNm: option.userRoleCodeNm,
  };
};

const mergeMembersByUserId = (members: GroupMember[]) => {
  const seenUserIds = new Set<string>();
  const result: GroupMember[] = [];

  for (const member of members) {
    if (!member.userId || seenUserIds.has(member.userId)) {
      continue;
    }
    seenUserIds.add(member.userId);
    result.push(member);
  }

  return result;
};

const NO_CACHE_QUERY_OPTIONS = {
  staleTime: 0,
  gcTime: 0,
  refetchOnMount: 'always' as const,
  refetchOnReconnect: 'always' as const,
};

const getErrorMessage = (error: unknown, fallbackMessage: string) => {
  return error instanceof Error ? error.message : fallbackMessage;
};

const useQueryErrorMessage = (
  messageApi: MessageInstance,
  isError: boolean,
  error: unknown,
  fallbackMessage: string,
) => {
  useEffect(() => {
    if (!isError) {
      return;
    }

    messageApi.error(getErrorMessage(error, fallbackMessage));
  }, [messageApi, isError, error, fallbackMessage]);
};

export function useGroupMembersPage() {
  const queryClient = useQueryClient();
  const params = useParams();
  const t = useTranslations('groupMembers');
  const tGroups = useTranslations('groups');
  const [messageApi, contextHolder] = message.useMessage();
  const { isManager } = useUserRole();

  const organizationCode = decodePathParam(params.organizationCode as string);
  const mainCode = decodePathParam(params.mainCode as string);
  const subCode = decodePathParam(params.subCode as string);
  const mainCodeKey = normalizeGroupName(mainCode);
  const subCodeKey = normalizeGroupName(subCode);
  const encodedOrganizationCode = encodeURIComponent(organizationCode);
  const encodedMainCode = encodeURIComponent(mainCode);
  const encodedSubCode = encodeURIComponent(subCode);

  const [members, setMembers] = useState<GroupMember[]>([]);
  const [pendingMembers, setPendingMembers] = useState<GroupMember[]>([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [candidateSearchText, setCandidateSearchText] = useState('');
  const [candidateSearchKeyword, setCandidateSearchKeyword] = useState('');
  const [isCandidateDropdownOpen, setIsCandidateDropdownOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<string | undefined>(undefined);
  const [isMembersUpdating, setIsMembersUpdating] = useState(false);
  const [deletedMemberToast, setDeletedMemberToast] = useState<DeletedMemberToast | null>(null);
  const skipNextCandidateSearchRef = useRef(false);
  const suppressNextEmptyCandidateSearchRef = useRef(false);
  const keepCandidateListVisibleRef = useRef(false);

  const rootGroupQueryKey = ['group-members-page', organizationCode, 'gitGroups'] as const;
  const rootGroupQuery = useQuery({
    queryKey: rootGroupQueryKey,
    queryFn: () => withRequestTimeout(
      getGitGroups(getApiClient(), { pathParams: {} }),
      15_000,
      clientFeedback('groupDelay'),
    ),
    retry: false,
    ...NO_CACHE_QUERY_OPTIONS,
  });

  const rootGroup = useMemo(() => {
    return rootGroupQuery.data?.result?.groups?.find((group) => normalizeGroupName(group.name) === mainCodeKey);
  }, [mainCodeKey, rootGroupQuery.data]);

  const rootGroupId = rootGroup ? Number(rootGroup.id) : null;
  const subGroupQueryKey = ['group-members-page', organizationCode, mainCodeKey, 'gitSubGroups', rootGroupId] as const;

  const subGroupQuery = useQuery({
    queryKey: subGroupQueryKey,
    queryFn: () => withRequestTimeout(
      getGitGroupsGroupId(getApiClient(), { pathParams: { groupId: rootGroupId! } }),
      15_000,
      clientFeedback('subgroupDelay'),
    ),
    enabled: !!rootGroupId,
    retry: false,
    ...NO_CACHE_QUERY_OPTIONS,
  });

  const subGroup = useMemo(() => {
    return subGroupQuery.data?.result?.subgroups?.find((group) => normalizeGroupName(group.name) === subCodeKey);
  }, [subCodeKey, subGroupQuery.data]);

  const projectId = subGroup ? Number(subGroup.id) : null;
  const hasValidProjectId = Number.isFinite(projectId) && (projectId ?? 0) > 0;
  const membersQueryKey = ['group-members-page', organizationCode, mainCodeKey, subCodeKey, 'project-members', projectId] as const;

  const membersQuery = useQuery({
    queryKey: membersQueryKey,
    queryFn: async () => fetchProjectMembers(projectId ?? 0),
    enabled: hasValidProjectId,
    retry: false,
    ...NO_CACHE_QUERY_OPTIONS,
  });

  useEffect(() => {
    if (membersQuery.data) {
      setMembers(membersQuery.data);
      return;
    }

    if (!hasValidProjectId) {
      setMembers([]);
    }
  }, [hasValidProjectId, membersQuery.data]);

  useQueryErrorMessage(
    messageApi,
    rootGroupQuery.isError,
    rootGroupQuery.error,
    clientFeedback('groups'),
  );
  useQueryErrorMessage(
    messageApi,
    subGroupQuery.isError,
    subGroupQuery.error,
    clientFeedback('subgroups'),
  );
  useQueryErrorMessage(
    messageApi,
    membersQuery.isError,
    membersQuery.error,
    clientFeedback('projectMembers'),
  );

  useEffect(() => {
    if (!deletedMemberToast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setDeletedMemberToast(null);
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [deletedMemberToast]);

  const candidateQuery = useQuery({
    queryKey: ['group-member-candidates', candidateSearchKeyword],
    queryFn: async () => searchMgntUserOptions(candidateSearchKeyword),
    enabled: showAddPanel && candidateSearchKeyword.trim().length > 0,
    ...NO_CACHE_QUERY_OPTIONS,
  });

  const candidateOptionById = useMemo(() => {
    const nextMap = new Map<string, MgntUserOption>();
    (candidateQuery.data ?? []).forEach((option) => {
      nextMap.set(option.value, option);
    });
    return nextMap;
  }, [candidateQuery.data]);

  const blockedCandidateIds = useMemo(() => {
    return new Set([
      ...members.map((member) => member.userId),
      ...pendingMembers.map((member) => member.userId),
    ]);
  }, [members, pendingMembers]);

  const candidateOptions = useMemo(() => {
    return (candidateQuery.data ?? [])
      .filter((option) => !blockedCandidateIds.has(option.value))
      .map((option) => ({ value: option.value, label: option.label }));
  }, [blockedCandidateIds, candidateQuery.data]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      if (roleFilter !== 'all' && member.userRoleCode !== roleFilter) {
        return false;
      }

      if (!searchText) {
        return true;
      }

      const query = searchText.toLowerCase();
      const memberName = (member.userNm || '').toLowerCase();
      const memberId = member.userId.toLowerCase();

      return memberName.includes(query) || memberId.includes(query);
    });
  }, [members, roleFilter, searchText]);

  const roleOptions = useMemo(() => {
    return [
      { value: 'all', label: t('allRoles') },
      ...getProjectRoleOptions(members),
    ];
  }, [members, t]);

  useEffect(() => {
    if (roleFilter === 'all') {
      return;
    }

    const isCurrentRoleAvailable = roleOptions.some((option) => option.value === roleFilter);
    if (!isCurrentRoleAvailable) {
      setRoleFilter('all');
    }
  }, [roleFilter, roleOptions]);

  const breadcrumbItems: BreadcrumbItemInput[] = [
    { label: tGroups('title'), href: `/og/${encodedOrganizationCode}/groups` },
    { label: mainCode, href: `/og/${encodedOrganizationCode}/groups/${encodedMainCode}` },
    {
      label: subCode,
      href: `/og/${encodedOrganizationCode}/groups/${encodedMainCode}/${encodedSubCode}`,
    },
    { label: t('breadcrumb') },
  ];

  const resetCandidateSelection = () => {
    setSelectedCandidate(undefined);
    setCandidateSearchText('');
    setCandidateSearchKeyword('');
    setIsCandidateDropdownOpen(false);
    keepCandidateListVisibleRef.current = false;
    suppressNextEmptyCandidateSearchRef.current = false;
  };

  const invalidateMemberQueries = async (resolvedProjectId: number) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: membersQueryKey }),
      queryClient.invalidateQueries({
        queryKey: buildOrganizationQueryKey(organizationCode, 'project-members', resolvedProjectId),
      }),
    ]);
  };

  const addPendingMember = (candidateId: string) => {
    const option = candidateOptionById.get(candidateId);
    if (!option) {
      resetCandidateSelection();
      return;
    }

    const nextMember = toGroupMember(option);
    if (members.some((member) => member.userId === nextMember.userId)) {
      resetCandidateSelection();
      return;
    }

    setPendingMembers((previous) => {
      if (previous.some((member) => member.userId === nextMember.userId)) {
        return previous;
      }
      return [...previous, nextMember];
    });

    resetCandidateSelection();
  };

  const submitCandidateSearch = () => {
    const keyword = candidateSearchText.trim();

    if (!keyword) {
      setCandidateSearchKeyword('');
      setIsCandidateDropdownOpen(false);
      keepCandidateListVisibleRef.current = false;
      return;
    }

    keepCandidateListVisibleRef.current = true;
    suppressNextEmptyCandidateSearchRef.current = true;
    setCandidateSearchText('');
    setIsCandidateDropdownOpen(true);

    if (keyword === candidateSearchKeyword) {
      void candidateQuery.refetch();
      return;
    }

    setCandidateSearchKeyword(keyword);
  };

  const handleCommitPendingMembers = async () => {
    if (pendingMembers.length === 0) {
      return;
    }

    const resolvedProjectId = projectId;
    if (!resolvedProjectId) {
      messageApi.error(clientFeedback('unknownProject'));
      return;
    }

    const nextMembers = mergeMembersByUserId([...members, ...pendingMembers]);

    setIsMembersUpdating(true);
    try {
      await replaceProjectMembers(
        resolvedProjectId,
        pendingMembers.map((member) => member.userId),
      );
      setMembers(nextMembers);
      setPendingMembers([]);
      resetCandidateSelection();
      setShowAddPanel(false);
      await invalidateMemberQueries(resolvedProjectId);
    } catch (error) {
      messageApi.error(getErrorMessage(error, clientFeedback('addMember')));
    } finally {
      setIsMembersUpdating(false);
    }
  };

  const handleRemovePendingMember = (userId: string) => {
    setPendingMembers((previous) => previous.filter((member) => member.userId !== userId));
  };

  const handleAddButtonClick = () => {
    if (isMembersUpdating) {
      messageApi.warning(t('addBlockedUpdating'));
      return;
    }

    if (pendingMembers.length === 0) {
      messageApi.warning(t('addBlockedNoPendingMembers'));
      return;
    }

    if (!projectId) {
      messageApi.warning(t('addBlockedProjectLoading'));
      return;
    }

    void handleCommitPendingMembers();
  };

  const handleRemoveMember = async (target: GroupMember) => {
    if (!target.userId) {
      return;
    }

    const resolvedProjectId = projectId;
    if (!resolvedProjectId) {
      messageApi.error(clientFeedback('unknownProject'));
      return;
    }

    setIsMembersUpdating(true);
    try {
      await deleteProjectMembers(resolvedProjectId, [target.userId]);
      setMembers((previous) => previous.filter((member) => member.userId !== target.userId));
      setDeletedMemberToast({
        memberName: target.userNm || target.userId,
        groupName: subCode,
      });
      await invalidateMemberQueries(resolvedProjectId);
    } catch (error) {
      messageApi.error(getErrorMessage(error, clientFeedback('removeMember')));
    } finally {
      setIsMembersUpdating(false);
    }
  };

  const handleCandidateSearch = (keyword: string) => {
    if (skipNextCandidateSearchRef.current) {
      skipNextCandidateSearchRef.current = false;
      return;
    }

    // Closing the dropdown can emit an extra empty onSearch event; ignore it.
    if (suppressNextEmptyCandidateSearchRef.current && !keyword.trim()) {
      suppressNextEmptyCandidateSearchRef.current = false;
      return;
    }

    setCandidateSearchText(keyword);
    if (!keyword.trim()) {
      keepCandidateListVisibleRef.current = false;
      setIsCandidateDropdownOpen(false);
      return;
    }

    keepCandidateListVisibleRef.current = false;
    if (keyword.trim() !== candidateSearchKeyword.trim()) {
      if (isCandidateDropdownOpen) {
        suppressNextEmptyCandidateSearchRef.current = true;
        setIsCandidateDropdownOpen(false);
      }
      return;
    }

    setIsCandidateDropdownOpen(true);
  };

  const handleCandidateInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();
    submitCandidateSearch();
  };

  const handleCandidateOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      keepCandidateListVisibleRef.current = false;
      setIsCandidateDropdownOpen(false);
      return;
    }

    if (keepCandidateListVisibleRef.current) {
      setIsCandidateDropdownOpen(true);
      return;
    }

    // Start a new search session when users re-focus the input after closing the list.
    if (!candidateSearchText.trim()) {
      setCandidateSearchKeyword('');
      setIsCandidateDropdownOpen(false);
      return;
    }

    setIsCandidateDropdownOpen(true);
  };

  const handleCandidateChange = (value: unknown) => {
    if (typeof value !== 'string') {
      setSelectedCandidate(undefined);
      return;
    }

    // Ignore free-typed values; only commit when a real searched option is selected.
    if (!candidateOptionById.has(value)) {
      return;
    }

    setSelectedCandidate(value);
    skipNextCandidateSearchRef.current = true;
    keepCandidateListVisibleRef.current = false;
    setIsCandidateDropdownOpen(false);
    addPendingMember(value);
  };

  const handleMemberSearch = (value: string) => {
    setSearchText(value);
  };

  const handleMemberSearchInputChange = (value: string) => {
    if (!value) {
      setSearchText('');
    }
  };

  const isProjectLoading = rootGroupQuery.isPending || (Boolean(rootGroupId) && subGroupQuery.isPending);
  const isMemberListLoading = isProjectLoading || (hasValidProjectId && membersQuery.isPending);

  return {
    contextHolder,
    t,
    isManager,
    subCode,
    breadcrumbItems,
    deletedMemberToast,
    showAddPanel,
    setShowAddPanel,
    isMembersUpdating,
    pendingMembers,
    handleAddButtonClick,
    candidateOptions,
    selectedCandidate,
    candidateSearchText,
    isCandidateDropdownOpen,
    setIsCandidateDropdownOpen: handleCandidateOpenChange,
    isCandidateSearching: candidateQuery.isFetching,
    isCandidateKeywordEntered: candidateSearchKeyword.trim().length > 0,
    handleCandidateSearch,
    handleCandidateInputKeyDown,
    handleCandidateChange,
    handleRemovePendingMember,
    roleFilter,
    setRoleFilter,
    roleOptions,
    sortDropdownOpen,
    setSortDropdownOpen,
    handleMemberSearch,
    handleMemberSearchInputChange,
    filteredMembers,
    isMemberListLoading,
    handleRemoveMember,
  };
}
