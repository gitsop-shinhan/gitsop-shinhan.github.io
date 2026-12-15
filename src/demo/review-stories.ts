import * as files from './review-files.ts';
import { date } from './common.ts';
import { members } from './team.ts';
import { frontendId } from './frontend-repository.ts';

// Changes are ordered newest first, just like the MR commit list.
type Discussion = { question: string; reply: string };
type Change = [path: string, subject: string, revision: files.Revision, discussion?: Discussion];
export type ReviewStory = {
  id: number;
  projectId: number;
  title: string;
  branch: string;
  author: number;
  reviewers: number[];
  approved: number;
  state: 'O' | 'M' | 'C';
  age: number;
  ticket?: number;
  pipeline?: 'success' | 'running' | 'failed' | 'canceled';
  previousRun?: { status: 'failed' | 'canceled'; log: string };
  testLog?: string;
  scan?: 'clear' | 'review';
  description: string;
  changes: Change[];
  question: string;
  reply: string;
  ai?: string;
  note?: string;
};

export const featured: ReviewStory[] = [
  {
    id: 101, projectId: 101, title: 'Improve widget ordering on the home screen',
    branch: 'feature/widgets', author: 0, reviewers: [1, 3, 5], approved: 3, state: 'O',
    age: 410, ticket: 2, pipeline: 'success', scan: 'clear',
    previousRun: { status: 'failed', log: 'Browser worker disconnected during keyboard navigation tests.\n3 tests did not finish.' },
    testLog: 'PASS widgetOrder.test.ts (12)\nPASS migrateLayout.test.ts (6)\nPASS keyboard.spec.ts (3)\n21 tests passed.',
    description: `## Restore widget order after a catalog update

Home saved array positions. Removing Offers shifted every widget below it, and the next save overwrote the customer's layout.

- Migrate saved positions to stable IDs using the previous catalog.
- Drop retired and duplicate IDs, then append new widgets in catalog order.
- Keep focus on the moved widget and announce its new position.

**Regression coverage** · Existing layouts, empty preferences, duplicate IDs, and keyboard navigation at both ends of the list.`,
    changes: [
      ['src/home/widgetOrder.ts', 'fix: preserve saved order when the catalog changes', files.widgetOrder],
      ['src/home/widgetOrder.test.ts', 'test: reproduce removal and duplicate IDs in one refresh', files.widgetTests],
      ['tests/home/keyboard.spec.ts', 'test: check focus and announcements after keyboard reorder', files.keyboard],
      ['src/home/WidgetList.tsx', 'feat: announce position changes to screen readers', files.widgetList, {
        question: 'At the top of the list, does pressing Alt + Up announce a move that never happened?',
        reply: 'The move handler returns before updating the live region at either boundary. I added a second key press to the keyboard test.',
      }],
      ['src/home/migrateLayout.test.ts', 'test: cover missing catalog snapshots and stale positions', files.migrationTests],
      ['src/home/migrateLayout.ts', 'refactor: migrate legacy positions before loading the new catalog', files.migrateLayout, {
        question: 'An older client might have saved positions without a catalog snapshot. Can we avoid assigning them to unrelated widgets?',
        reply: 'Missing snapshots now produce an empty preference list. The order helper fills it from the current catalog. I added a fixture for that upgrade path.',
      }],
    ],
    question: 'What happens if Offers disappears while it is pinned between two other widgets?',
    reply: 'The saved list is filtered against the available IDs. The remaining two stay in place and Quick transfer goes last. I added that exact case.',
    ai: 'The set handles duplicate IDs and missing widgets in one pass. The saved preferences stay untouched, so a reset can still restore the original layout.',
    note: 'The browser worker dropped during the first run. All 21 tests passed on retry with the same commit. I also checked focus at 320, 390 and 768 px.',
  },
  {
    id: 102, projectId: 102, title: 'Cache recent searches in the command palette',
    branch: 'feature/search', author: 1, reviewers: [3, 0], approved: 1, state: 'O',
    age: 1500, ticket: 106, pipeline: 'running', scan: 'review',
    testLog: 'PASS cache.test.ts (9)\nRUN workspace-switch.spec.ts\nWaiting for the delayed response from workspace A.',
    description: `## Scope search results to the active workspace

Reopening the palette repeated the last lookup. The cache now retains up to 20 queries per workspace for 60 seconds. Switching workspaces invalidates pending responses.

Replay of 100 queries on the same fixture

| Metric | Baseline | With cache |
| --- | --- | --- |
| Repeat lookup, p95 | 184 ms | **12 ms** |
| Requests | 100 | **38** |
| Retained entries | 0 | 20 max |

**Pending** · Rerun the workspace isolation check with a delayed response from the previous workspace.`,
    changes: [
      ['src/search/cache.ts', 'fix: partition cached results by workspace', files.searchCache],
      ['tests/search/workspace-switch.spec.ts', 'test: replay a delayed response after switching workspaces', files.workspaceSwitch],
      ['src/search/useResults.ts', 'fix: discard responses from a previous search session', files.searchResults, {
        question: 'What if we leave A, switch to B and return to A before the first response arrives?',
        reply: 'Every switch creates a fresh session, even when the workspace ID matches again. The old response cannot replace the new list.',
      }],
      ['src/search/palette.ts', 'perf: return a fresh cache hit before requesting results', files.palette],
    ],
    question: 'Can switching workspaces show a suggestion from the previous project?',
    reply: 'Each workspace now owns a separate cache. The delayed response test is running against the new session guard.',
    ai: 'The delayed response test covers switching workspaces. One boundary is still untested. A query that arrives exactly at the expiry time should trigger a fresh lookup.',
  },
  {
    id: 103, projectId: 103, title: 'Make MR approval badges accessible',
    branch: 'fix/approval-badges', author: 0, reviewers: [5, 2, 4], approved: 1, state: 'O',
    age: 2940, ticket: 3, pipeline: 'failed', scan: 'clear',
    testLog: 'FAIL review-row.spec.ts · 320 px\nPending Approval increased the row height from 44 px to 64 px.\n17 passed, 1 failed.',
    description: `## Expose approval changes to screen readers

The approval cell only changed color after a review. It now renders a text label and announces changes without moving focus off the review action.

- [x] Verify the pending-to-approved transition with VoiceOver.
- [x] Check that the reviewer name stays visible at 200% zoom.
- [ ] Resolve the 320 px snapshot failure. The pending label wraps onto a second line.`,
    changes: [
      ['src/components/MRApprovalStatusBadge.tsx', 'feat: pair approval colors with readable status labels', files.approvalBadge],
      ['tests/reviews/review-row.spec.ts', 'test: capture pending and approved rows at compact widths', files.reviewSnapshots],
      ['src/components/ReviewRow.tsx', 'fix: announce approval updates without moving focus', files.reviewRow, {
        question: 'VoiceOver used to read the entire row twice. Is the live region still on the row?',
        reply: 'I moved it to the status cell. The reviewer name stays outside the live region, and the action keeps focus.',
      }],
    ],
    question: 'The two states are easy to follow. If we add a rejected state later, can we switch to an approval status enum so the label and color stay in sync?',
    reply: 'Yes. Rejected rows currently use a separate component. I linked that follow-up to the compact table review.',
    note: 'The labels read correctly in VoiceOver. The small-screen snapshot still needs a second look.',
  },
  {
    id: 104, projectId: 101, title: 'Consolidate shared button styles',
    branch: 'refactor/button-states', author: 3, reviewers: [0, 4], approved: 0, state: 'O',
    age: 23160, ticket: 4, pipeline: 'success',
    testLog: 'PASS button-states.spec.ts\nChecked 4 states across 2 themes and 3 viewport sizes.\n24 snapshots matched.',
    description: `## Share button states across the transfer flow

The transfer form and the review sheet now share the same button tokens in light and dark mode.

### Visual checks

- [x] Keyboard focus remains visible on the primary action.
- [x] Disabled buttons keep their label contrast.
- [ ] Confirm the pressed state on the review sheet with Design.`,
    changes: [
      ['src/styles/button.css', 'style: apply semantic colors to pressed buttons', files.buttons],
      ['src/transfer/review-sheet.css', 'fix: reserve space for focus outlines inside the sheet', files.sheet],
      ['tests/transfer/button-states.spec.ts', 'test: compare interaction states in light and dark mode', files.buttonTests],
      ['src/styles/focus.css', 'style: add a shared keyboard focus ring', files.focus, {
        question: 'Does the new ring clip inside the bottom sheet on small screens?',
        reply: 'I left 8 px between the button and the sheet boundary. The 3 px offset now fits at both text sizes.',
      }],
    ],
    question: 'Has Design signed off on the pressed color against the dark review sheet?',
    reply: 'The snapshots are ready. I am holding the merge until Design checks the dark variant.',
    ai: 'The semantic tokens make the button easier to theme. Check the pressed state against the sheet background in both modes.',
  },
  {
    id: 105, projectId: 102, title: 'Add filters to notification history',
    branch: 'feature/inbox-filters', author: 0, reviewers: [4, 1], approved: 2, state: 'O',
    age: 5805, ticket: 101, pipeline: 'success', scan: 'clear',
    testLog: 'PASS inbox-history.spec.ts\nBack navigation, deep links and empty lists passed in Chromium and WebKit.',
    description: `## Restore inbox state on back navigation

Choose **Unread**, **Mentions** or **Assigned to me**. The active filter survives a trip to a notification and back.

### Review path

1. Open Mentions and select an unread thread.
2. Return to the inbox. The same filter and scroll position should remain.
3. Mark the last mention as read to see the new empty state.`,
    changes: [
      ['src/inbox/useFilters.ts', 'feat: restore the selected inbox filter from the URL', files.filters],
      ['tests/inbox/inbox-history.spec.ts', 'test: restore scroll position after reading a mention', files.inboxTests],
      ['src/inbox/restoreScroll.ts', 'fix: restore the first visible thread after pagination', files.scroll, {
        question: 'Reading the last unread message can remove the anchor. Where should the list land?',
        reply: 'If the thread disappears, we reset to the top of the filtered list. An empty list keeps the filter and shows the clear action.',
      }],
      ['src/inbox/EmptyState.tsx', 'feat: add a contextual empty state for mentions', files.emptyState],
    ],
    question: 'If a saved filter is no longer available, where do we land?',
    reply: 'We fall back to All updates. The URL is cleaned up on the next selection.',
    note: 'Verified back navigation with both a single mention and a full page of results.',
  },
  {
    id: 106, projectId: 103, title: 'Add a guided setup for first-time contributors',
    branch: 'docs/first-run', author: 5, reviewers: [0, 3], approved: 2, state: 'M',
    age: 7340, ticket: 8, pipeline: 'success',
    description: `## From checkout to the first preview

The setup guide now includes the expected output for each step and a recovery path for a missing local configuration.

### Local preview

~~~sh
npm ci
npm run dev
~~~

**Verified** on a clean checkout with Node 22. The welcome screen opens with sample data and no account setup.`,
    changes: [
      ['docs/setup.md', 'docs: show the expected preview after installation', files.setup],
      ['src/welcome/Guide.tsx', 'feat: surface the setup guide on first launch', files.guide],
    ],
    question: 'Can someone verify the steps from a completely empty workspace?',
    reply: 'I tested a clean checkout twice. The preview opened without any manual configuration.',
  },
  {
    id: 107, projectId: 101, title: 'Keep the transfer summary visible on small screens',
    branch: 'fix/summary-layout', author: 1, reviewers: [4, 2], approved: 2, state: 'M',
    age: 8660, ticket: 11, pipeline: 'success', scan: 'clear',
    description: `## A clearer final check

The amount and recipient stay together above the confirmation button. Long names wrap onto a second line instead of pushing the amount off screen.

| Viewport | Recipient | Amount |
| --- | --- | --- |
| 320 px | Two lines | Visible |
| 390 px | One line | Visible |
| 768 px | One line | Visible |`,
    changes: [
      ['src/transfer/summary.css', 'fix: allow the recipient to wrap on compact screens', files.summary],
      ['src/transfer/Amount.tsx', 'fix: keep the currency and amount on one line', files.amount],
    ],
    question: 'Can a long recipient name push the currency onto a separate line?',
    reply: 'The amount has its own grid track. I verified the longest sample name at 200% text size.',
  },
  {
    id: 108, projectId: 102, title: 'Explore a compact navigation rail',
    branch: 'prototype/compact-rail', author: 2, reviewers: [3], approved: 0, state: 'C',
    age: 10140, ticket: 112, pipeline: 'canceled',
    description: `## Navigation study · 64 px rail

The prototype replaces persistent labels with icons and keyboard hints to make more room for the project board.

> **Decision** · Keep labels visible by default. Four of six participants confused the repository and project icons during the first session.

The next iteration will keep the compact layout as an option for experienced users.`,
    changes: [
      ['src/navigation/rail.css', 'prototype: compare an icon rail with the labeled sidebar', files.rail],
    ],
    question: 'How often did participants need to hover to identify a destination?',
    reply: 'Four people paused on the first task. I am closing the experiment and keeping the labeled version.',
  },
];

export const libraryReviews: ReviewStory[] = [
  {
    id: frontendId * 100, projectId: frontendId, title: 'Restore focus after closing a dialog',
    branch: 'feature/modal', author: 5, reviewers: [1, 0], approved: 1, state: 'O', age: 540,
    ticket: 105, pipeline: 'success', scan: 'clear',
    testLog: 'PASS dialog-focus.spec.ts\nVerified nested dialogs, removed triggers and Escape in Chromium, Firefox and WebKit.',
    description: `## Keep keyboard users in context

Closing a dialog now returns focus to the control that opened it. If that control disappears during an update, focus moves to the section heading.

### Keyboard walkthrough

1. Tab to **Request repository** and open the dialog.
2. Dismiss it with **Escape**. Check the focus ring on the original button.
3. Repeat after removing the button to exercise the fallback.`,
    changes: [
      ['src/components/Modal.tsx', 'fix: restore focus to the active trigger on dismiss', files.modal],
      ['tests/dialog-focus.spec.ts', 'test: return focus one level at a time in nested dialogs', files.dialogTests],
      ['src/components/modal/focusStack.ts', 'fix: track the trigger for each nested dialog', files.focusStack, {
        question: 'Can dismissing the member picker return focus to the page behind the request dialog?',
        reply: 'Each dialog removes only its own trigger. The new test closes the picker first and checks focus inside the parent before dismissing it.',
      }],
      ['src/components/Modal.module.css', 'style: keep the trigger ring outside the dialog boundary', files.modalStyles],
    ],
    question: 'What happens after the confirmation removes the original trigger?',
    reply: 'The section heading is still mounted. It receives focus without scrolling the page.',
    ai: 'The nested dialog test covers the Escape key. The close button also calls the shared dismiss handler, so both paths restore focus through the same stack.',
  },
  {
    id: frontendId * 100 + 1, projectId: frontendId, title: 'Define semantic colors for elevated surfaces',
    branch: 'feature/tokens', author: 4, reviewers: [3, 2, 5], approved: 2, state: 'O', age: 1020,
    ticket: 104, pipeline: 'running',
    description: `## Color tokens · Light and dark

Menus, tooltips and dialogs now share the same surface roles. Theme changes only replace the palette mapping.

| Surface | Light | Dark |
| --- | --- | --- |
| Canvas | Gray 50 | Gray 900 |
| Floating panel | White | Gray 800 |
| Divider | Gray 100 | Gray 700 |

> Check the divider over both the canvas and a raised card.`,
    changes: [
      ['src/foundations/theme.ts', 'refactor: assign floating surfaces by theme', files.surfaces],
      ['src/tokens/colorTokens.ts', 'feat: extend the gray ramp for dark surfaces', files.tokens],
    ],
    question: 'Is the floating panel color shared by the command palette and menus?',
    reply: 'Both now use the same token. The divider changes with the active theme as well.',
  },
];

const topics = [
  ['Limit retries', 'retryLimit', 8, 3, 'Repeated failures kept the queue busy long after a task had stopped making progress.', 'Does a successful request reset the retry count?', 'Yes, the next operation starts with a fresh counter.', 'Check that a successful operation clears the retry counter.'],
  ['Shorten the initial loading delay', 'delayMs', 600, 180, 'The loading hint appeared after the first interaction on slower connections.', 'Will a fast response flash the loading indicator?', 'The pending timer is canceled as soon as a result arrives.', 'Replay a fast response and confirm that no loading hint appears.'],
  ['Bound the result set', 'pageSize', 100, 25, 'Long result sets made the first page slower than the pages that followed.', 'What happens at the page boundary?', 'The cursor starts at the first unseen item, so the next page has no duplicates.', 'Page through {next} results. The last page should show exactly one item.'],
  ['Refresh stale entries', 'maxAgeSeconds', 900, 120, 'Returning to a previous view could show entries from the previous session.', 'Do we discard a fresh entry too?', 'Only expired entries are removed. A fresh entry is reused.', 'Wait {value} seconds before reopening the same view. Check that the expired data is replaced.'],
  ['Reduce concurrent updates', 'parallelJobs', 12, 4, 'Running every update together caused short bursts of unnecessary work.', 'Can a slow item block the rest of the queue?', 'Each available slot starts the next item independently.', 'Queue {next} jobs. The last job should wait for a free slot.'],
  ['Batch frequent updates', 'batchSize', 1, 10, 'A burst of changes triggered a separate refresh for each item.', 'Does the final partial batch get delivered?', 'We flush it when the input stream finishes.', 'Send {next} updates, then close the stream. Check that the partial batch arrives.'],
  ['Preserve more recent entries', 'historySize', 5, 15, 'Frequent users lost their recent selections after just a few changes.', 'Which entries leave the list first?', 'Oldest entries leave first. Selecting an existing entry moves it to the top.', 'Select {next} different items. Only the oldest entry should disappear.'],
  ['Extend the preview timeout', 'previewTimeoutMs', 1500, 3000, 'Large previews expired before the first frame appeared on slower devices.', 'Can users still cancel a preview immediately?', 'Yes, dismissing the preview cancels the timer and the pending work.', 'Cancel the preview before {value} ms and confirm the timer stops.'],
] as const;

type Repository = { id: number; name: string; mrCount: number; branchCnt: number };
const archive = new Map<number, ReviewStory[]>();
export function storiesFor(repo: Repository): ReviewStory[] {
  const cached = archive.get(repo.id);
  if (cached) return cached;
  const list = [...featured, ...libraryReviews].filter(item => item.projectId === repo.id);
  const areas = repo.name.includes('api') || repo.name.includes('backend')
    ? ['exports', 'webhooks', 'reports', 'notifications', 'imports', 'subscriptions', 'jobs']
    : ['search', 'notifications', 'widgets', 'reports', 'previews', 'activity', 'suggestions'];
  for (let i = list.length; i < repo.mrCount; i++) {
    const [subject, option, before, after, reason, question, reply, testPlan] = topics[(i + repo.id) % topics.length];
    const area = areas[i % areas.length];
    const author = (repo.id + i) % members.length;
    const open = i < Math.min(3, repo.branchCnt - 2);
    const state = open ? 'O' : i % 5 ? 'M' : 'C';
    const title = subject + ' for ' + area;
    const change = 'export const ' + option + ' = ' + after;
    const verification = testPlan.replace('{value}', String(after)).replace('{next}', String(after + 1));
    const details = [
      '| Setting | Previous | Proposed |\n| --- | --- | --- |\n| `' + option + '` | ' + before + ' | **' + after + '** |',
      '### Configuration\n\n```ts\n' + change + ' // previously ' + before + '\n```',
      '**' + option + '** · ' + before + ' → **' + after + '**',
    ][i % 3];
    list.push({
      id: repo.id * 100 + i, projectId: repo.id, title, branch: 'fix/' + area + '-' + option.toLowerCase(),
      author, reviewers: [(author + 1) % members.length, (author + 3) % members.length],
      approved: open ? i % 3 : state === 'M' ? 2 : 0, state, age: 1200 + i * 430 + repo.id % 60,
      pipeline: open ? (i === 1 ? 'running' : 'success') : undefined,
      description: '## ' + repo.name + ' · ' + area + '\n\n' + reason + '\n\n' + details + '\n\n> **Test plan** · ' + verification,
      changes: [['src/' + area + '/settings.ts', 'fix: ' + title.toLowerCase(), files.settings(area, option, before, after)]],
      question, reply,
      ai: open && i % 2 === 0 ? 'The new value of `' + option + '` applies to ' + area + '. Keep the default of ' + before + ' for the other modules.' : undefined,
      note: state === 'C' ? 'Closing this proposal. We will keep ' + option + ' at ' + before + ' for this release.' : undefined,
    });
  }
  archive.set(repo.id, list);
  return list;
}

export const updatedMinutes = (story: ReviewStory) => [8, 0, 44, 13, 60, 205, 1, 605][story.id - 101] ?? Math.floor(story.age * 0.56);
// A request can stay open for days before its latest round of review.
export function eventMinutes(story: ReviewStory, progress: number) {
  const last = updatedMinutes(story);
  const duration = Math.min(story.age - last, story.id === 104 ? 35 : story.id === 107 ? 25 : 210);
  return last + Math.round(duration * (1 - progress));
}

const pushMinutes = (story: ReviewStory) =>
  story.pipeline === 'running' ? updatedMinutes(story) + 3 : eventMinutes(story, 0.64);

export function reviewRuns(story: ReviewStory) {
  if (!story.pipeline) return [];
  const start = pushMinutes(story) - 1;
  const previous = story.previousRun;
  return [
    { status: story.pipeline, started: previous ? start - 9 : start, testLog: story.testLog },
    ...(previous ? [{ status: previous.status, started: start, testLog: previous.log }] : []),
  ];
}

export function storyCommits(story: ReviewStory) {
  const author = members[story.author];
  const hash = (index: number) => ((Math.imul(story.id * 10 + index, 0x9e3779b1) >>> 0).toString(16).padStart(8, '0')).repeat(5);
  return story.changes.map(([, title], i) => {
    const progress = 0.64 - (0.6 * i) / Math.max(1, story.changes.length - 1);
    const timestamp = date(0, i === 0 ? pushMinutes(story) : eventMinutes(story, progress));
    return {
      id: hash(i), short_id: hash(i).slice(0, 8), title, message: title,
      parent_ids: i + 1 < story.changes.length ? [hash(i + 1)] : [],
      author_name: author.name, committer_name: author.name, author_email: author.userId + '@example.invalid',
      created_at: timestamp, authored_date: timestamp, committed_date: timestamp,
    };
  });
}

export function storyDiff([path, , revision]: Change) {
  return {
    old_path: path, new_path: path, new_file: revision.newFile, renamed_file: false, deleted_file: false,
    diff: revision.diff,
  };
}
