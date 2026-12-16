import { date } from './common.ts';
import { automatedReviewMinutes, commitAuthor, commitPushMinutes, eventMinutes, featured, storyCommits, type ReviewStory } from './review-stories.ts';
import { pipelineRuns, scanBreakdown } from './builds.ts';
import { repositories } from './repositories.ts';
import { commentsFor, requests, storyById, toRequest } from './reviews.ts';
import { members } from './team.ts';
import { ticketCommentEvents } from './ticket-comments.ts';
import { findProjectTask } from './projects.ts';
import type { ActivityListItem } from '../lib/activity/review-threads.ts';

const [emma, maya, lucas, , , felix] = members;
const techAI: Author = { name: 'Tech AI', userId: 'tech-ai', actor: 'BOT' };
const scanner: Author = { name: 'RinoBot', userId: 'jikirino', actor: 'SECURITY' };
const pipeline: Author = { name: 'Pipeline', userId: 'system', actor: 'SYSTEM' };

type Activity = ActivityListItem & { object: string; action: string; projectId?: string; taskId?: string };
type Author = Pick<typeof emma, 'name' | 'userId'> & { actor?: 'BOT' | 'SECURITY' | 'SYSTEM' };

function repositoryEvent(
  minutes: number, author: Author, request: typeof requests[number], object: string, action: string,
  details: NonNullable<Activity['comments']> = {},
): Activity {
  return {
    context: 'REPOSITORY', actor: author.actor ?? 'USER',
    object, action, userId: author.userId, userNm: author.name, createDttm: date(0, minutes),
    projectId: request.prjId, mrInfoSeq: request.mergeRequestIid,
    comments: { branch: request.sourceBranchNm, ...details },
  };
}

function projectEvent(
  minutes: number, author: Author, taskId: number, object: 'TICKET' | 'MILESTONE',
  action: string,
): Activity {
  return {
    context: 'PROJECT', actor: 'USER', object, action, taskId: String(taskId),
    userId: author.userId, userNm: author.name, createDttm: date(0, minutes),
  };
}

function timelineFor(story: ReviewStory) {
  const request = toRequest(story);
  const author = members[story.author];
  const events: Activity[] = [repositoryEvent(story.age, author, request, 'MR', 'CREATED')];
  if (story.scan) {
    const { scanStarted, scanFinished } = automatedReviewMinutes(story);
    const levels = scanBreakdown(story.scan);
    const result = levels.some(level => level.count > 0) ? 'DETECTED' : 'COMPLETED';
    events.push(repositoryEvent(scanStarted, scanner, request, 'SECURITY', 'STARTED'), {
      ...repositoryEvent(scanFinished, scanner, request, 'SECURITY', result),
      securitySummary: levels.map(({ label, count }) => label + ' ' + count).join(', '),
    });
  }
  const commits = storyCommits(story);
  commits.forEach((commit, index) => {
    events.push({
      ...repositoryEvent(commitPushMinutes(story, index), commitAuthor(story, index), request, 'BRANCH', 'PUSHED'),
      commit,
    });
  });
  const repo = repositories.find(item => item.id === story.projectId)!;
  const runs = story.pipeline ? pipelineRuns(repo).filter(run => run.sha === commits[0].id) : [];
  for (const { id, ref, status, started } of runs) {
    if (status === 'pending') continue;
    const run = { id: String(id), ref };
    events.push({ ...repositoryEvent(started, pipeline, request, 'PIPELINE', 'STARTED'), pipeline: { ...run, status: 'running' } });
    if (status !== 'running') {
      const result = { success: 'SUCCEEDED', failed: 'FAILED', canceled: 'CANCELED' }[status];
      events.push({ ...repositoryEvent(started - 4, pipeline, request, 'PIPELINE', result), pipeline: { ...run, status } });
    }
  }
  for (const comment of commentsFor(story)) {
    const actor = comment.userId === techAI.userId ? techAI : { userId: comment.userId, name: comment.userNm };
    const event = repositoryEvent(0, actor, request, comment.reviewText.position ? 'DIFF_COMMENT' : 'COMMENT', 'CREATED', comment);
    events.push({ ...event, createDttm: comment.createAt });
  }
  story.reviewers.slice(0, story.approved).forEach((index, i) => {
    const progress = 0.88 + (story.state === 'M' ? 0.08 : 0.12) * (i + 1) / story.approved;
    events.push(repositoryEvent(eventMinutes(story, progress), members[index], request, 'MR', 'APPROVED'));
  });
  if (story.state !== 'O') {
    events.push(repositoryEvent(eventMinutes(story, 1), author, request, 'MR', story.state === 'M' ? 'MERGED' : 'CLOSED'));
  }
  return events.sort((a, b) => String(a.createDttm).localeCompare(String(b.createDttm))).map((item, index) => ({
    ...item, id: story.id * 100 + 20 + index, updateDttm: item.createDttm,
  }));
}

export function reviewActivity(id: number) {
  const story = storyById(id);
  return story ? timelineFor(story) : [];
}

// The dashboard shows highlights. Opening an MR shows its entire thread in chronological order.
const highlights = featured.map(timelineFor);
const highlight = (index: number, object: string, action: string, actor?: string) =>
  highlights[index].findLast(item => item.object === object && item.action === action && (!actor || item.actor === actor))!;

const timeline: Activity[] = [
  highlight(1, 'BRANCH', 'PUSHED'),
  highlight(6, 'MR', 'APPROVED'),
  highlight(3, 'BRANCH', 'PUSHED'),
  highlight(4, 'COMMENT', 'CREATED', 'USER'),
  highlight(2, 'DIFF_COMMENT', 'CREATED'),
  highlight(1, 'COMMENT', 'CREATED', 'BOT'),
  ticketCommentEvents(101)[0],
  projectEvent(188, maya, 2, 'MILESTONE', 'CHANGED'),
  highlight(5, 'MR', 'MERGED'),
  highlight(5, 'PIPELINE', 'SUCCEEDED'),
  highlight(5, 'PIPELINE', 'STARTED'),
  highlight(1, 'SECURITY', 'DETECTED'),
  projectEvent(305, lucas, 3, 'TICKET', 'CHANGED'),
  ticketCommentEvents(4)[0],
  highlight(0, 'MR', 'CREATED'),
  repositoryEvent(421, emma, requests[0], 'BRANCH', 'CREATED'),
  projectEvent(490, emma, 103, 'MILESTONE', 'CREATED'),
  projectEvent(530, felix, 8, 'TICKET', 'CLOSED'),
  highlight(7, 'MR', 'CLOSED'),
];

export const activities = timeline.map((item, index) => ({
  ...item, id: item.id ?? 1001 + index, updateDttm: item.createDttm,
})).sort((a, b) => String(b.createDttm).localeCompare(String(a.createDttm)));

export function ticketActivity(taskId: number): Activity[] {
  const events = activities.filter(item => item.taskId === String(taskId) && item.object !== 'TICKET_COMMENT');
  const task = findProjectTask(taskId);
  const creator = members.find(member => member.userId === task?.creatorUserId);
  const history: Activity[] = [...events, ...ticketCommentEvents(taskId)];
  if (task && creator && !events.some(item => item.object === 'TICKET' && item.action === 'CREATED')) {
    history.push({
      ...projectEvent(0, creator, taskId, 'TICKET', 'CREATED'),
      id: 9_000_000 + taskId, createDttm: task.createdAt, updateDttm: task.createdAt,
    });
  }
  return history.sort((a, b) => String(b.createDttm).localeCompare(String(a.createDttm)));
}
