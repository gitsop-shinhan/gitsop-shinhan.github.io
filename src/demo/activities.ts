import { date } from './common.ts';
import { commits } from './repositories.ts';
import { approvalReview, requests } from './reviews.ts';
import { members } from './team.ts';
import type { ActivityListItem } from '../lib/activity/review-threads.ts';

const [minji, soojung, junho, haeun, youngjae, jinhyuk] = members;
const techAI: Author = { name: 'Tech AI', userId: 'tech-ai', actor: 'BOT' };
const scanner: Author = { name: 'Jikirino', userId: 'jikirino', actor: 'SECURITY' };
const pipeline: Author = { name: 'Pipeline', userId: 'system', actor: 'SYSTEM' };

const aiReview = `### Summary

1. Check that semantic colors reference the base palette.
2. Review token names for interactive states.
3. Ask the design system team to review the changes.

### AI Code Review

The new button styles separate color values from their roles. That makes it easier to update a theme without changing each component.

A few details are worth checking before merging.

1. Use the existing **primary** token for the active state.
2. Give hover and disabled states the same naming pattern across components.
3. Check the contrast of secondary text in both light and dark mode.

The component examples would also benefit from a dark mode preview.`;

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

const { request, file, refs } = approvalReview;
const timeline: Activity[] = [
  { ...repositoryEvent(0, soojung, requests[1], 'BRANCH', 'PUSHED'), commit: commits[1] },
  repositoryEvent(1, junho, requests[6], 'MR', 'APPROVED'),
  { ...repositoryEvent(13, haeun, requests[3], 'BRANCH', 'PUSHED'), commit: commits[3] },
  repositoryEvent(60, youngjae, requests[4], 'COMMENT', 'CHANGED'),
  repositoryEvent(120, jinhyuk, request, 'DIFF_COMMENT', 'CREATED', {
    reviewText: {
      comment: 'The two states are easy to follow. If we add a rejected state later, consider using an approval status enum instead of a boolean so the label and color stay in sync.',
      position: {
        positionType: 'text', oldPath: file, newPath: file, newLine: 7,
        baseSha: refs.base_sha, startSha: refs.start_sha, headSha: refs.head_sha,
      },
    },
  }),
  repositoryEvent(135, techAI, requests[1], 'COMMENT', 'CREATED', { reviewText: { comment: aiReview } }),
  projectEvent(160, minji, 1, 'TICKET_COMMENT', 'CREATED', 'The filters now keep the selected tab when you switch between repositories.'),
  projectEvent(188, soojung, 2, 'MILESTONE', 'CHANGED'),
  repositoryEvent(205, minji, requests[5], 'MR', 'MERGED'),
  repositoryEvent(220, pipeline, requests[5], 'PIPELINE', 'SUCCEEDED'),
  repositoryEvent(235, haeun, requests[5], 'PIPELINE', 'STARTED'),
  repositoryEvent(250, scanner, requests[1], 'SECURITY', 'DETECTED'),
  projectEvent(305, junho, 3, 'TICKET', 'CREATED'),
  projectEvent(362, haeun, 108, 'TICKET_COMMENT', 'CREATED', 'I added examples for keyboard focus and disabled buttons.'),
  repositoryEvent(405, soojung, requests[3], 'MR', 'CREATED'),
  repositoryEvent(410, minji, requests[0], 'MR', 'CREATED'),
  repositoryEvent(421, soojung, requests[3], 'BRANCH', 'CREATED'),
  projectEvent(490, minji, 103, 'MILESTONE', 'CREATED'),
  projectEvent(530, jinhyuk, 4, 'TICKET', 'CLOSED'),
  repositoryEvent(605, youngjae, requests[7], 'MR', 'CLOSED'),
];

export const activities = timeline.map((item, index) => ({
  ...item, id: 1001 + index, updateDttm: item.createDttm,
}));
