import { date } from './common.ts';
import { eventMinutes, featured, reviewRuns, storyCommits, type ReviewStory } from './review-stories.ts';
import { commentsFor, requests, storyById, toRequest } from './reviews.ts';
import { members } from './team.ts';
import type { ActivityListItem } from '../lib/activity/review-threads.ts';

const [minji, soojung, junho, haeun, , jinhyuk] = members;
const techAI: Author = { name: 'Tech AI', userId: 'tech-ai', actor: 'BOT' };
const scanner: Author = { name: 'Jikirino', userId: 'jikirino', actor: 'SECURITY' };
const pipeline: Author = { name: 'Pipeline', userId: 'system', actor: 'SYSTEM' };

type Activity = ActivityListItem & { object: string; action: string; projectId?: string; taskId?: string };
type Author = Pick<typeof minji, 'name' | 'userId'> & { actor?: 'BOT' | 'SECURITY' | 'SYSTEM' };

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
  minutes: number, author: Author, taskId: number, object: 'TICKET' | 'TICKET_COMMENT' | 'MILESTONE',
  action: string, message?: string,
): Activity {
  return {
    context: 'PROJECT', actor: 'USER', object, action, taskId: String(taskId),
    userId: author.userId, userNm: author.name, createDttm: date(0, minutes),
    comments: message ? { message } : undefined,
  };
}

function timelineFor(story: ReviewStory) {
  const request = toRequest(story);
  const author = members[story.author];
  const events: Activity[] = [repositoryEvent(story.age, author, request, 'MR', 'CREATED')];
  const commits = storyCommits(story);
  for (const commit of commits) {
    events.push({ ...repositoryEvent(0, author, request, 'BRANCH', 'PUSHED'), commit, createDttm: commit.created_at });
  }
  for (const { status, started } of reviewRuns(story)) {
    events.push(repositoryEvent(started, pipeline, request, 'PIPELINE', 'STARTED'));
    if (status !== 'running') {
      const result = { success: 'SUCCEEDED', failed: 'FAILED', canceled: 'CANCELED' }[status];
      events.push(repositoryEvent(started - 4, pipeline, request, 'PIPELINE', result));
    }
  }
  for (const comment of commentsFor(story)) {
    const actor = comment.userId === techAI.userId ? techAI : { userId: comment.userId, name: comment.userNm };
    const event = repositoryEvent(0, actor, request, comment.reviewText.position ? 'DIFF_COMMENT' : 'COMMENT', 'CREATED', comment);
    events.push({ ...event, createDttm: comment.createAt });
  }
  if (story.scan === 'review') events.push(repositoryEvent(eventMinutes(story, 0.85), scanner, request, 'SECURITY', 'DETECTED'));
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
  projectEvent(160, minji, 101, 'TICKET_COMMENT', 'CREATED', 'The inbox now keeps the selected filter when you return from a notification.'),
  projectEvent(188, soojung, 2, 'MILESTONE', 'CHANGED'),
  highlight(5, 'MR', 'MERGED'),
  highlight(5, 'PIPELINE', 'SUCCEEDED'),
  highlight(5, 'PIPELINE', 'STARTED'),
  highlight(1, 'SECURITY', 'DETECTED'),
  projectEvent(305, junho, 3, 'TICKET', 'CHANGED'),
  projectEvent(362, haeun, 4, 'TICKET_COMMENT', 'CREATED', 'I added examples for keyboard focus and disabled buttons.'),
  highlight(0, 'MR', 'CREATED'),
  repositoryEvent(421, minji, requests[0], 'BRANCH', 'CREATED'),
  projectEvent(490, minji, 103, 'MILESTONE', 'CREATED'),
  projectEvent(530, jinhyuk, 8, 'TICKET', 'CLOSED'),
  highlight(7, 'MR', 'CLOSED'),
];

export const activities = timeline.map((item, index) => ({
  ...item, id: item.id ?? 1001 + index, updateDttm: item.createDttm,
})).sort((a, b) => String(b.createDttm).localeCompare(String(a.createDttm)));
