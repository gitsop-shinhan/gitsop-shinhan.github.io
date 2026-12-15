import { toRecordArray } from '@/lib/normalizers/primitive';
import { getApiClient, getGitGroups, getGitGroupsGroupId } from '@/services/apis';
import { fetchProjectMembers, type ProjectMemberItem } from '@/services/project-members-api';
import { isRepositorySubCodePlaceholder } from '@/lib/utils/repository-path';
import {
  resolveApprovalRootGroupId,
  resolveApprovalMembersGroupId,
  type ApprovalMembersGroup,
} from './approval-members-group-id.model';

export const fetchApprovalMembersByRoute = async ({
  mainCode,
  subCode,
}: {
  mainCode?: string | null;
  subCode?: string | null;
}): Promise<ProjectMemberItem[]> => {
  const rootGroupsResponse = await getGitGroups(getApiClient(), { pathParams: {} });
  const rootGroups = toRecordArray(rootGroupsResponse?.result?.groups) as ApprovalMembersGroup[];
  const rootGroupId = resolveApprovalRootGroupId({
    mainCode,
    rootGroups,
  });

  if (!rootGroupId) {
    return [];
  }

  const subGroupsResponse = isRepositorySubCodePlaceholder(subCode)
    ? undefined
    : await getGitGroupsGroupId(getApiClient(), { pathParams: { groupId: rootGroupId } });
  const subGroups = toRecordArray(subGroupsResponse?.result?.subgroups) as ApprovalMembersGroup[];

  const approvalMembersGroupId = resolveApprovalMembersGroupId({
    mainCode,
    subCode,
    rootGroups,
    subGroups,
  });

  return approvalMembersGroupId
    ? fetchProjectMembers(approvalMembersGroupId)
    : [];
};
