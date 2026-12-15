import { getApiClient } from '@/demo/client';
import { getProjectItbpiMembers as getProjectItbpiMembersRaw } from '../../lib/api-sdk/src/endpoints/project';
import { getUserActivity as getUserActivityRaw, postUserActivityTaskId as postUserActivityTaskIdRaw } from '../../lib/api-sdk/src/endpoints/user';
import {
  getGitMergeRequestsUsers as getGitMergeRequestsUsersRaw,
  getGitMergeRequestsRequestIdNoti as getGitMergeRequestsRequestIdNotiRaw,
  getGitSearch as getGitSearchRaw,
  updateGitProjectsMergeReviewsReviewId as updateGitProjectsMergeReviewsReviewIdRaw,
} from '../../lib/api-sdk/src/endpoints/git';
import { getMngtSec as getMngtSecRaw } from '../../lib/api-sdk/src/endpoints/mngt';
import { getMngtSecTriggerProjectId as getMngtSecTriggerProjectIdRaw } from '../../lib/api-sdk/src/endpoints/mngt';
import { updateGitProjectsProjectId as updateGitProjectsProjectIdRaw } from '../../lib/api-sdk/src/endpoints/git';

export { getApiClient };
export { getGitGroupGroupIdProjects } from '../../lib/api-sdk/src/endpoints/default';

type DeleteGitProjectsProjectIdRepositoryBranchesParams = {
  pathParams: {
    projectId: number;
  };
  query?: {
    branchName?: string;
  };
  headers?: Record<string, string>;
};

type DeleteGitProjectsProjectIdRepositoryBranchesResponse = {
  resultCode?: number;
  resultMessage?: string;
  result?: Record<string, unknown>;
};

export async function deleteGitProjectsProjectIdRepositoryBranches(
  client: ReturnType<typeof getApiClient>,
  params: DeleteGitProjectsProjectIdRepositoryBranchesParams,
): Promise<DeleteGitProjectsProjectIdRepositoryBranchesResponse> {
  const { projectId } = params.pathParams;
  const response = await client.request({
    method: 'DELETE',
    url: `/git/projects/${encodeURIComponent(String(projectId))}/repository/branches`,
    params: params.query,
    headers: params.headers,
  });

  return response.data as DeleteGitProjectsProjectIdRepositoryBranchesResponse;
}

export async function downloadSecurityVulnerabilityReport(
  client: ReturnType<typeof getApiClient>,
  vulnId: string,
) {
  return client.request<Blob>({
    method: 'GET',
    url: `/mgnt/sec/${encodeURIComponent(vulnId)}/download`,
    responseType: 'blob',
  });
}

const getProjectItbpiMembersCompat = getProjectItbpiMembersRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof getProjectItbpiMembersRaw>[1],
) => ReturnType<typeof getProjectItbpiMembersRaw>;

const getGitSearchCompat = getGitSearchRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof getGitSearchRaw>[1],
) => ReturnType<typeof getGitSearchRaw>;

const getUserActivityCompat = getUserActivityRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof getUserActivityRaw>[1],
) => ReturnType<typeof getUserActivityRaw>;

const postUserActivityTaskIdCompat = postUserActivityTaskIdRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof postUserActivityTaskIdRaw>[1],
) => ReturnType<typeof postUserActivityTaskIdRaw>;

const getGitMergeRequestsRequestIdNotiCompat = getGitMergeRequestsRequestIdNotiRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof getGitMergeRequestsRequestIdNotiRaw>[1],
  ) => ReturnType<typeof getGitMergeRequestsRequestIdNotiRaw>;

const getGitMergeRequestsUsersCompat = getGitMergeRequestsUsersRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof getGitMergeRequestsUsersRaw>[1],
) => ReturnType<typeof getGitMergeRequestsUsersRaw>;

const getMngtSecCompat = getMngtSecRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof getMngtSecRaw>[1],
) => ReturnType<typeof getMngtSecRaw>;

const updateGitProjectsProjectIdCompat = updateGitProjectsProjectIdRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof updateGitProjectsProjectIdRaw>[1],
) => ReturnType<typeof updateGitProjectsProjectIdRaw>;

const getMngtSecTriggerProjectIdCompat = getMngtSecTriggerProjectIdRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof getMngtSecTriggerProjectIdRaw>[1],
) => ReturnType<typeof getMngtSecTriggerProjectIdRaw>;

const updateGitProjectsMergeReviewsReviewIdCompat = updateGitProjectsMergeReviewsReviewIdRaw as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof updateGitProjectsMergeReviewsReviewIdRaw>[1],
) => ReturnType<typeof updateGitProjectsMergeReviewsReviewIdRaw>;

export {
  getDashboard,
  getBoardNotiCount,
  getBoardNoti,
  getGitGroups,
  getGitGroupsGroupId,
  getGitProjects,
  getGitProjectsProjectId,
  getGitProjectsName,
  getGitProjectsProjectIdRepositoryBranches,
  postGitProjectsProjectIdRepositoryBranches,
  getGitProjectsProjectIdRepositoryTree,
  getGitProjectsProjectIdRepositoryFilesFilePathRaw,
  getGitProjectsProjectIdRepositoryBlobsHashRaw,
  postGitProjectsProjectIdGitlabci,
  getGitProjectsProjectIdUsers,
  getGitProjectsProjectIdMergeRequestsHist,
  getMngtProjects,
  getMngtProjectsProjectId,
  getUserFavorites,
  postUserFavorites,
  deleteUserFavoritesProjectId,
  getUserFavoritesProjectIdCheck,
  getProjectMapping,
  postProjectCreateRequest,
  getProjectCreateInfolist,
  updateProjectCreateCancelCancelId,
  getProjectCodeDept,
  getMgntCodeListCodeId,
  getMgntCodesCodeId,
  getGitMergeRequests,
  getGitMergeRequestsRequestId,
  getGitProjectProjectIdMergeRequestsRequestId,
  getGitProjectProjectIdMergeRequestsCheck,
  getGitProjectProjectIdMergeRequestsRequestIdCheck,
  getGitProjectsProjectIdMergeRequestsRequestIdCommits,
  getGitProjectsProjectIdMergeRequestsRequestIdNewdiff,
  postGitProjectsProjectIdMergeRequests,
  updateGitProjectsProjectIdMergeRequests,
  getGitMergeRequestsRequestIdApprover,
  postGitMergeRequestsRequestIdApprover,
  getMgntUser,
  getMgntUserInfo,
  getMgntUserUserIdByUserId,
  postGitProjectsMergeReview,
  getGitProjectsMergeReviews,
  postGitProjectsMergeRequestsRequestIdClose,
  postGitProjectsMergeRequestsRequestIdApprove,
  getGitProjectsMergeReviewsCnt,
  getBuildPipelineProjectId,
  getBuildPipelinePipelineNameProjectIdBuildId,
  getBuildPipelinePipelineNameProjectIdBuildIdStageId,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTrigger,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry,
  getGitlabrunnerBuildPipelineProjectIdJobJobId,
  postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay,
  getMngtCicdsVariant2Jenkins,
  getMngtCicdsVariant3GitlabRunner,
  getMngtCicdsCicdId,
  getGitProjectsProjectIdRepositoryCommits,
  getGitProjectsProjectIdRepositoryCommitsCommitId,
  getGitProjectsProjectIdRepositoryCommitsCommitIdDiff,
  deleteGitProjectsProjectIdRepositoryBranchesBranchName,
  getGitProjectsProjectIdRepositoryTags,
  postGitProjectsProjectIdRepositoryTags,
  deleteGitProjectsProjectIdRepositoryTagsTagName,
  getMngtSecSecId,
  postMngtSecSecId,
  getMngtSecPipelineProjectId,
  getMngtSecPipelineProjectIdBuildId,
  getMngtSecPipelineProjectIdBuildIdStageId,
} from '@gitsop/api-sdk';

export {
  getGitMergeRequestsUsersCompat as getGitMergeRequestsUsers,
  getGitMergeRequestsRequestIdNotiCompat as getGitMergeRequestsRequestIdNoti,
  getGitSearchCompat as getGitSearch,
  getMngtSecCompat as getMngtSec,
  getMngtSecTriggerProjectIdCompat as getMngtSecTriggerProjectId,
  getProjectItbpiMembersCompat as getProjectItbpiMembers,
  getUserActivityCompat as getUserActivity,
  postUserActivityTaskIdCompat as postUserActivityTaskId,
  updateGitProjectsMergeReviewsReviewIdCompat as updateGitProjectsMergeReviewsReviewId,
  updateGitProjectsProjectIdCompat as updateGitProjectsProjectId,
};
