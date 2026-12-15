import { date, page, type Query } from './common.ts';
import { currentUser, members } from './team.ts';
import { commits, branches, repositories, diffList } from './repositories.ts';

export const requests = commits.map((commit, i) => {
  const repo = repositories[i % 3];
  const requester = i % 2 ? members[1 + i % 5] : currentUser;
  const reviewer = i % 2 ? currentUser : members[1];
  const approveStatus = ['RP', 'R', 'R', 'R', 'RP', 'RM', 'RM', 'R1'][i];
  return {
    mrInfoSeq: 101 + i, mergeRequestIid: String(101 + i), envGrpNm: currentUser.gitType,
    prjId: repo.projectId, prjNm: repo.name, sourceBranchNm: branches[2 + i % 3].name,
    targetBranchNm: 'develop', mrTitle: commit.title, mrDesc: '## Changes\n' + commit.title + '\n\nI tested the affected screens. Please review the changes.',
    requestDttm: date(i === 3 ? 16 : i, 45), mrStatus: i < 5 ? 'O' : i === 7 ? 'C' : 'M',
    approveStatus, mrRequesterId: requester.userId, mrRequesterNm: requester.name, requester,
    reviewerIds: reviewer.userId, reviewerId: reviewer.userId, reviewerNm: reviewer.name, reviewer,
    reviewerApproveStatus: approveStatus, delYn: 'N', pmsInfo: { issuId: String(i + 1), milestone: 'Core Development' },
  };
});

export const approvalReview = {
  request: requests[2],
  file: 'src/components/MRApprovalStatusBadge.tsx',
  refs: { base_sha: commits[3].id, start_sha: commits[3].id, head_sha: commits[2].id },
};
const approvalDiff = {
  old_path: approvalReview.file, new_path: approvalReview.file,
  new_file: false, renamed_file: false, deleted_file: false,
  diff: `@@ -5,0 +6,3 @@
+  const approvalStatusLabel = isApproved ? 'Approved' : 'Pending Approval';
+  const approvalStatusVariant = isApproved ? 'success' : 'warning';
+  return <Badge tone={approvalStatusVariant}>{approvalStatusLabel}</Badge>;
`,
};

// Generate the rest of a repository's history only when it is opened.
// The dashboard keeps its original set of assigned reviews.
export function repositoryHistory(projectId: string) {
  const repo = repositories.find(item => item.projectId === projectId);
  if (!repo) return [];
  const history = requests.filter(item => item.prjId === projectId);
  const topics = ['navigation', 'filters', 'validation', 'pagination', 'permissions', 'notifications', 'error handling', 'search'];
  const changes = ['Improve', 'Test', 'Document', 'Refactor', 'Simplify', 'Optimize', 'Update'];
  for (let i = history.length; i < repo.mrCount; i++) {
    const template = requests[i % requests.length];
    const id = repo.id * 100 + i;
    const title = changes[Math.floor(i / topics.length) % changes.length] + ' ' + topics[i % topics.length] + ' in ' + repo.name;
    history.push({
      ...template, mrInfoSeq: id, mergeRequestIid: String(id), prjId: projectId, prjNm: repo.name,
      mrTitle: title, mrDesc: title + '.', requestDttm: date(0, 15 + i * 50),
      targetBranchNm: 'main', sourceBranchNm: 'feature/update-' + (i + 1),
    });
  }
  return history;
}

export function reviewData(path: string, query: Query) {
  const parts = path.split('/');
  const id = parts[parts.indexOf('requests') + 1] ?? query.mrInfoSeq;
  const requestId = Number(id);
  const detailSource = requestId >= 10000 ? repositoryHistory(String(Math.floor(requestId / 100))) : requests;
  const request = detailSource.find(item => item.mrInfoSeq === requestId) ?? requests[0];
  if (path.endsWith('/approver')) {
    const status = ['RP', 'RM'].includes(request.approveStatus);
    return { mrApproveInfoVo: {
      type: 'reviewer', process: { total: 1, processing: Number(status) },
      mrApproveUsers: [{ ...request.reviewer, status, reviewId: 1 }],
    } };
  }
  if (path.endsWith('/commits')) return { commits: commits.slice(0, 3) };
  if (path.endsWith('/newdiff')) {
    if (request === approvalReview.request) return { MRdiff: [approvalDiff], MRdiffRef: approvalReview.refs };
    return { MRdiff: diffList, MRdiffRef: { base_sha: commits[3].id, head_sha: commits[0].id, start_sha: commits[3].id } };
  }
  if (path.endsWith('/noti')) return null;
  if (path.includes('/reviews')) {
    if (path.endsWith('/cnt')) return { mrReviewCnt: 2 };
    const mrReviews = ['Can you check that the order stays the same on mobile?', 'Confirmed on mobile. I added a test for it too.'].map((comment, i) => ({
      ...[request.reviewer, request.requester][i], id: i + 1, parentId: 0,
      mrInfoSeq: request.mrInfoSeq, mergeRequestIid: request.mergeRequestIid,
      reviewText: { type: 'Review comment', comment }, createAt: date(0, 25 - i * 10), updateAt: date(0, 25 - i * 10),
    }));
    return { mrReviews, paginationInfo: page(mrReviews, query).paginationInfo };
  }
  if (path.startsWith('/git/project/')) {
    if (id === 'check') return { mrStatus: { mrStatus: 'O', mrId: request.mrInfoSeq } };
    return { mr: {
      id: request.mrInfoSeq, iid: Number(request.mergeRequestIid), projectId: Number(request.prjId),
      title: request.mrTitle, description: request.mrDesc, author: request.requester,
      createdAt: request.requestDttm, updatedAt: request.requestDttm,
      sourceBranch: request.sourceBranchNm, targetBranch: request.targetBranchNm,
      state: request.mrStatus === 'O' ? 'opened' : request.mrStatus === 'M' ? 'merged' : 'closed',
      mergeStatus: 'can_be_merged', hasConflicts: false, rebase: false,
    } };
  }
  if (Number(id)) return { mrInfo: request };
  const history = id === 'hist';
  const source = history ? repositoryHistory(parts[3]) : requests;
  const filtered = source.filter(item =>
    (!query.mrStatus || item.mrStatus === query.mrStatus)
    && (!query.approveStatus || item.approveStatus === query.approveStatus)
    && (query.searcher !== 'reviewer' || item.reviewerId === currentUser.userId)
    && (query.searcher !== 'requester' || item.mrRequesterId === currentUser.userId));
  const { items, paginationInfo } = page(filtered, query);
  return history ? { mrHistList: items, paginationInfo } : { mrInfoList: items, paginationInfo };
}
