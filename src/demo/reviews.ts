import { date, page, type Query } from './common.ts';
import { currentUser, members } from './team.ts';
import { commits, repositories } from './repositories.ts';
import { frontendCommits, frontendId } from './frontend-repository.ts';
import { projects, projectTasks } from './projects.ts';
import {
  eventMinutes, featured, storiesFor, storyCommits, storyDiff, updatedMinutes, type ReviewStory,
} from './review-stories.ts';

export function toRequest(story: ReviewStory) {
  const repo = repositories.find(item => item.id === story.projectId)!;
  const requester = members[story.author];
  const reviewers = story.reviewers.map(index => members[index]);
  const reviewer = reviewers[0];
  const approveStatus = story.state === 'M' ? 'RM' : story.state === 'C' ? 'R1'
    : story.approved === reviewers.length ? 'RP' : 'R';
  const project = projects.find(item => item.pmsId === repo.pmsInfo.pmsId)!;
  const task = story.ticket ? projectTasks(project.pmsId).find(item => item.taskId === story.ticket) : undefined;
  return {
    mrInfoSeq: story.id, mergeRequestIid: String(story.id), envGrpNm: currentUser.gitType,
    prjId: repo.projectId, prjNm: repo.name, sourceBranchNm: story.branch,
    targetBranchNm: repo.id === frontendId ? 'dev' : story.id < 10000 ? 'develop' : 'main',
    mrTitle: story.title, mrDesc: story.description,
    requestDttm: date(0, story.age), reviewerDttm: date(0, updatedMinutes(story)), mrStatus: story.state,
    approveStatus, mrRequesterId: requester.userId, mrRequesterNm: requester.name, requester,
    reviewerIds: reviewers.map(user => user.userId).join(','), reviewerId: reviewer.userId, reviewerNm: reviewer.name, reviewer,
    reviewerApproveStatus: approveStatus, delYn: 'N',
    pluginsInfo: { aiAssistants: !!story.ai, rinoSec: !!story.scan, mattermost: story.changes.length > 1 },
    pmsInfo: task && {
      pmsId: task.pmsId, pmsCode: project.pmsCode, taskId: task.taskId, issuId: String(task.taskId),
      milestoneId: task.milestoneId, milestone: String(task.milestoneId),
    },
  };
}

export const requests = featured.map(toRequest);

export function repositoryHistory(projectId: string) {
  const repo = repositories.find(item => item.projectId === projectId);
  return repo ? storiesFor(repo).map(toRequest) : [];
}

export function storyById(id: number) {
  if (id < 10000) return featured.find(story => story.id === id);
  const repo = repositories.find(item => item.id === Math.floor(id / 100));
  return repo && storiesFor(repo).find(story => story.id === id);
}

function diffRefs(story: ReviewStory) {
  const base = story.projectId === frontendId ? frontendCommits[0] : commits[1];
  return { base_sha: base.id, start_sha: base.id, head_sha: storyCommits(story)[0].id };
}

export function commentsFor(story: ReviewStory) {
  const refs = diffRefs(story);
  const [file, , primary] = story.changes[0];
  const root = story.id * 100;
  function comment(
    index: number, author: { userId: string; name: string }, text: string, progress: number,
    target?: { path: string; line: number }, parentId = 0,
  ) {
    const timestamp = date(0, eventMinutes(story, progress));
    const position = target && {
      positionType: 'text', oldPath: target.path, newPath: target.path, newLine: target.line,
      baseSha: refs.base_sha, startSha: refs.start_sha, headSha: refs.head_sha,
    };
    return {
      id: root + index, parentId,
      userId: author.userId, userNm: author.name,
      mrInfoSeq: String(story.id), mergeRequestIid: String(story.id),
      reviewText: { type: 'Review comment', comment: text, position },
      createAt: timestamp, updateAt: timestamp,
    };
  }
  const author = members[story.author];
  const comments = [
    comment(1, members[story.reviewers[0]], story.question, 0.68, { path: file, line: primary.line }),
    comment(2, author, story.reply, story.pipeline === 'running' ? 0.995 : 0.74, undefined, root + 1),
  ];
  if (story.ai) comments.push(comment(3, { name: 'Tech AI', userId: 'tech-ai' },
    '### AI Code Review\n\n**' + file + '**\n\n' + story.ai, 0.78));
  if (story.note) comments.push(comment(4, members[story.reviewers[1]], story.note, 0.84));
  let thread = 0;
  for (const [path, , revision, discussion] of story.changes) {
    if (!discussion) continue;
    const reviewer = members[story.reviewers[(thread + 1) % story.reviewers.length]];
    const id = 5 + thread * 2;
    const progress = 0.48 - thread * 0.18;
    comments.push(
      comment(id, reviewer, discussion.question, progress, { path, line: revision.line }),
      comment(id + 1, author, discussion.reply, progress + 0.12, undefined, root + id),
    );
    thread++;
  }
  return comments.sort((a, b) => a.createAt.localeCompare(b.createAt));
}

export function reviewData(path: string, query: Query) {
  const parts = path.split('/');
  const id = path.includes('/reviews') ? query.mrInfoSeq ?? query.mergeRequestId : parts[parts.indexOf('requests') + 1];
  if (id === 'check') {
    const existing = repositoryHistory(parts[3]).find(mr => mr.mrStatus === 'O'
      && mr.sourceBranchNm === query.sourceBranch && mr.targetBranchNm === query.targetBranch);
    return { mrStatus: existing ? { mrStatus: existing.mrStatus, mrId: existing.mergeRequestIid } : {} };
  }
  const story = storyById(Number(id)) ?? featured[0];
  if (path.endsWith('/approver')) {
    return { mrApproveInfoVo: {
      type: 'reviewer', process: { total: story.reviewers.length, processing: story.approved },
      mrApproveUsers: story.reviewers.map((index, i) => ({
        ...members[index], status: i < story.approved, reviewId: story.id * 100 + 10 + i,
      })),
    } };
  }
  if (path.endsWith('/commits')) return { commits: storyCommits(story) };
  if (path.endsWith('/newdiff')) {
    const comments = commentsFor(story);
    const MRdiff = story.changes.map(change => {
      const roots = comments.filter(item => item.reviewText.position?.newPath === change[0]);
      const inlineComments = comments.filter(item => roots.some(root => item.id === root.id || item.parentId === root.id));
      return { ...storyDiff(change), inlineComments };
    });
    return { MRdiff, MRdiffRef: diffRefs(story) };
  }
  if (path.endsWith('/noti')) return null;
  if (path.includes('/reviews')) {
    const comments = commentsFor(story);
    if (path.endsWith('/cnt')) return { mrReviewCnt: comments.length };
    const { items, paginationInfo } = page(comments, query);
    return { mrReviews: items, paginationInfo };
  }
  const request = toRequest(story);
  if (path.startsWith('/git/project/')) {
    return { mr: {
      id: story.id, iid: story.id, projectId: story.projectId,
      title: story.title, description: story.description, author: request.requester,
      createdAt: request.requestDttm, updatedAt: request.reviewerDttm,
      sourceBranch: story.branch, targetBranch: request.targetBranchNm,
      state: story.state === 'O' ? 'opened' : story.state === 'M' ? 'merged' : 'closed',
      mergeStatus: 'can_be_merged', hasConflicts: false, rebase: false,
    } };
  }
  if (Number(id)) return { mrInfo: request };
  const history = id === 'hist';
  const source = history ? repositoryHistory(parts[3]) : requests;
  const filtered = source.filter(item =>
    (!query.mrStatus || item.mrStatus === query.mrStatus)
    && (!query.approveStatus || item.approveStatus === query.approveStatus)
    && (query.searcher !== 'reviewer' || item.reviewerIds.split(',').includes(currentUser.userId))
    && (query.searcher !== 'requester' || item.mrRequesterId === currentUser.userId));
  const { items, paginationInfo } = page(filtered, query);
  return history ? { mrHistList: items, paginationInfo } : { mrInfoList: items, paginationInfo };
}
