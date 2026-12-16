import { date, page, type Query } from './common.ts';
import { currentUser, members } from './team.ts';
import { commits, repositories } from './repositories.ts';
import { frontendCommits, frontendId } from './frontend-repository.ts';
import { projects, projectTasks } from './projects.ts';
import type { MergeRequestPmsInfo } from '../lib/merge-requests/mr-pms-info.ts';
import type { PostGitMergeRequestsRequestIdApproverRequestBody } from '../../lib/api-sdk/src/types/git.ts';
import type { ReviewCreateRequest, ReviewItem } from '../types/review.ts';
import {
  automatedReviewMinutes, eventMinutes, featured, storiesFor, storyCommits, storyDiff, updatedMinutes, type ReviewStory,
} from './review-stories.ts';

type ReviewEdit = {
  mrInfoSeq: number;
  mrDesc?: string;
  delYn?: string;
  pluginsInfo?: Record<string, unknown>;
  pmsInfo?: MergeRequestPmsInfo;
};

const reviewEdits = new Map<number, ReviewEdit>();
const approverEdits = new Map<number, PostGitMergeRequestsRequestIdApproverRequestBody>();

export function editReview(projectId: number, body: unknown) {
  const edit = body as ReviewEdit;
  const id = Number(edit.mrInfoSeq);
  if (storyById(id)?.projectId !== projectId) throw new Error('Unknown merge request');
  reviewEdits.set(id, { ...reviewEdits.get(id), ...structuredClone(edit) });
}

export function editApprovers(id: number, body: unknown) {
  const change = body as PostGitMergeRequestsRequestIdApproverRequestBody;
  if (!storyById(id) || !Array.isArray(change.mrApproveUsers)) throw new Error('Invalid reviewers');
  approverEdits.set(id, structuredClone(change));
}

function approversFor(story: ReviewStory) {
  const edit = approverEdits.get(story.id);
  const users = edit?.mrApproveUsers?.map((user, i) => {
    const member = members.find(item => item.userId === user.userId);
    return {
      ...member, ...user, userId: user.userId ?? '', userNm: member?.name ?? user.userNm ?? '',
      status: Boolean(user.status), reviewId: user.reviewId ?? story.id * 100 + 10 + i,
    };
  }) ?? story.reviewers.map((index, i) => ({
    ...members[index], status: i < story.approved, reviewId: story.id * 100 + 10 + i,
  }));
  return {
    type: edit?.type ?? 'reviewer',
    process: { total: users.length, processing: users.filter(user => user.status).length },
    mrApproveUsers: users,
  };
}

export function toRequest(story: ReviewStory) {
  const repo = repositories.find(item => item.id === story.projectId)!;
  const requester = members[story.author];
  const edit = reviewEdits.get(story.id);
  const { mrApproveUsers: reviewers, process } = approversFor(story);
  const reviewer = reviewers[0];
  const approveStatus = story.state === 'M' ? 'RM' : story.state === 'C' ? 'R1'
    : process.processing === reviewers.length ? 'RP' : 'R';
  const project = projects.find(item => item.pmsId === repo.pmsInfo.pmsId)!;
  const task = story.ticket ? projectTasks(project.pmsId).find(item => item.taskId === story.ticket) : undefined;
  return {
    mrInfoSeq: story.id, mergeRequestIid: String(story.id), envGrpNm: currentUser.gitType,
    headSha: storyCommits(story)[0].id,
    prjId: repo.projectId, prjNm: repo.name, sourceBranchNm: story.branch,
    targetBranchNm: repo.id === frontendId ? 'dev' : story.id < 10000 ? 'develop' : 'main',
    mrTitle: story.title, mrDesc: edit?.mrDesc ?? story.description,
    requestDttm: date(0, story.age), reviewerDttm: date(0, updatedMinutes(story)), mrStatus: story.state,
    approveStatus, mrRequesterId: requester.userId, mrRequesterNm: requester.name, requester,
    reviewerIds: reviewers.map(user => user.userId).join(','), reviewerId: reviewer?.userId, reviewerNm: reviewer?.userNm, reviewer,
    reviewerApproveStatus: approveStatus, delYn: edit?.delYn ?? 'N',
    pluginsInfo: edit?.pluginsInfo ?? { aiAssistants: true, rinoSec: !!story.scan, mattermost: story.changes.length > 1 },
    pmsInfo: edit?.pmsInfo ?? (task && {
      pmsId: task.pmsId, pmsCode: project.pmsCode, taskId: task.taskId, issuId: String(task.taskId),
      ...(task.milestoneId && { milestoneId: task.milestoneId, milestone: String(task.milestoneId) }),
    }),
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

type DemoComment = ReviewItem & { mergeRequestIid: string; createAt: string };

// Shared by client-side routes. Reloading the page restores the original demo.
const addedComments = new Map<number, DemoComment[]>();
const commentEdits = new Map<number, { comment: string; updateAt: string }>();
let nextCommentId = Date.now();

export function addReviewComment(body: unknown) {
  const request = body as Partial<ReviewCreateRequest> | undefined;
  const id = Number(request?.mrInfoSeq);
  const text = request?.reviewText;
  if (!storyById(id) || !text?.comment?.trim()) throw new Error('Invalid MR comment');

  const timestamp = date();
  const comments = addedComments.get(id) ?? [];
  comments.push({
    id: nextCommentId++,
    parentId: Number(request?.parentId) || 0,
    mrInfoSeq: String(id),
    mergeRequestIid: String(id),
    userId: currentUser.userId,
    userNm: currentUser.name,
    userProfiles: currentUser.userProfiles,
    reviewText: structuredClone(text),
    createAt: timestamp,
    updateAt: timestamp,
  });
  addedComments.set(id, comments);
}

export function editReviewComment(reviewId: number, body: unknown) {
  const comment = (body as { comment?: string } | undefined)?.comment?.trim();
  if (!comment) throw new Error('Invalid MR comment');
  commentEdits.set(reviewId, { comment, updateAt: date() });
}

export function commentsFor(story: ReviewStory): DemoComment[] {
  const refs = diffRefs(story);
  const [file, , primary] = story.changes[0];
  const root = story.id * 100;
  const at = (progress: number) => eventMinutes(story, progress);
  function comment(
    index: number, author: { userId: string; name: string }, text: string, minutesAgo: number,
    target?: { path: string; line: number }, parentId = 0,
  ): DemoComment {
    const timestamp = date(0, minutesAgo);
    const position = target && {
      positionType: 'text' as const, oldPath: target.path, newPath: target.path, newLine: target.line,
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
  const [feedbackPath, , feedbackRevision] = story.changes[story.feedback.file];
  const summary = story.ai.summary.map((line, i) => (i + 1) + '. ' + line).join('\n');
  const review = ['### Summary', summary, '### AI Code Review', '`' + file + '`', story.ai.review].join('\n\n');
  const comments = [
    comment(3, { name: 'Tech AI', userId: 'tech-ai' }, review, automatedReviewMinutes(story).aiReview),
    comment(1, members[story.reviewers[0]], story.question, at(0.52), { path: file, line: primary.line }),
    comment(2, author, story.reply, at(story.pipeline === 'running' ? 0.995 : 0.60), undefined, root + 1),
    comment(9, members[story.reviewers[story.reviewers.length - 1]], story.feedback.text, at(0.63), {
      path: feedbackPath, line: feedbackRevision.line,
    }),
  ];
  if (story.note) comments.push(comment(4, members[story.reviewers[1]], story.note, at(0.84)));
  let thread = 0;
  for (const [path, , revision, discussion] of story.changes) {
    if (!discussion) continue;
    const reviewer = members[story.reviewers[(thread + 1) % story.reviewers.length]];
    const id = 5 + thread * 2;
    const progress = 0.48 - thread * 0.18;
    comments.push(
      comment(id, reviewer, discussion.question, at(progress), { path, line: revision.line }),
      comment(id + 1, author, discussion.reply, at(progress + 0.12), undefined, root + id),
    );
    thread++;
  }
  comments.push(...(addedComments.get(story.id) ?? []));
  return comments.sort((a, b) => a.createAt.localeCompare(b.createAt)).map(item => {
    const edit = commentEdits.get(item.id);
    return edit
      ? { ...item, updateAt: edit.updateAt, reviewText: { ...item.reviewText, comment: edit.comment } }
      : item;
  });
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
  if (path.endsWith('/approver')) return { mrApproveInfoVo: approversFor(story) };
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
      title: request.mrTitle, description: request.mrDesc, author: request.requester,
      createdAt: request.requestDttm, updatedAt: request.reviewerDttm,
      sourceBranch: story.branch, targetBranch: request.targetBranchNm,
      state: story.state === 'O' ? 'opened' : story.state === 'M' ? 'merged' : 'closed',
      mergeStatus: 'can_be_merged', hasConflicts: false, rebase: false,
    } };
  }
  if (Number(id)) return { mrInfo: request };
  const history = id === 'hist';
  const source = history ? repositoryHistory(parts[3]) : [
    ...featured.map(toRequest),
    ...repositories.flatMap(repo => storiesFor(repo).filter(story => story.subjects).map(toRequest)),
  ];
  const filtered = source.filter(item =>
    (!query.mrStatus || item.mrStatus === query.mrStatus)
    && (!query.approveStatus || item.approveStatus === query.approveStatus)
    && (query.searcher !== 'reviewer' || item.reviewerIds.split(',').includes(currentUser.userId))
    && (query.searcher !== 'requester' || item.mrRequesterId === currentUser.userId));
  const { items, paginationInfo } = page(filtered, query);
  return history ? { mrHistList: items, paginationInfo } : { mrInfoList: items, paginationInfo };
}
