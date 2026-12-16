import { largeReview } from './large-reviews.ts';
import * as files from './review-files.ts';
import { date } from './common.ts';
import { members } from './team.ts';
import { frontendId } from './frontend-repository.ts';
import type { SecuritySeverityCounts } from '../lib/normalizers/security.ts';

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
  scan?: 'clear' | Partial<SecuritySeverityCounts>;
  description: string;
  changes: Change[];
  // Multiple files may belong to a single commit in a coordinated release.
  subjects?: string[];
  updated?: number;
  question: string;
  reply: string;
  ai: { summary: string[]; review: string };
  // Independent feedback on a changed line, alongside the question/reply threads.
  feedback: { file: number; text: string };
  note?: string;
};

export const featured: ReviewStory[] = [
  {
    id: 101, projectId: 101, title: 'Improve widget ordering on the home screen',
    branch: 'feature/widgets', author: 0, reviewers: [1, 3, 5], approved: 3, state: 'O',
    age: 410, ticket: 2, pipeline: 'success', scan: 'clear',
    previousRun: { status: 'failed', log: 'Browser worker disconnected during keyboard navigation tests.\n3 tests did not finish.' },
    testLog: 'PASS widgetOrder.test.ts (12)\nPASS migrateLayout.test.ts (6)\nPASS keyboard.spec.ts (3)\n21 tests passed.',
    description: `## Preserve custom Home layouts across catalog releases

Home now keeps the customer’s preferred widget order when a release adds, removes or replaces widgets. Older layouts migrate on the first read, even if the customer skipped a release.

> **The regression we almost missed** — Offers left the catalog on the same day Quick transfer arrived. Both catalogs had three entries, so the old length check passed. Saving the screen then made the wrong order permanent.

### Restore the layout in three passes

1. **Recover identity.** Resolve version 1 positions against the catalog snapshot that originally produced them. Version 2 already stores IDs and skips this step.
2. **Reconcile availability.** Consume each saved ID once. A retired widget or duplicate can no longer displace a valid selection.
3. **Place new widgets.** Append the remaining IDs in catalog order. Keep the original arrays intact for the next save or reset.

### Replay a catalog change

| Saved preference | What changed | Restored order |
| --- | --- | --- |
| Spending → Offers → Accounts | Offers replaced by Quick transfer | **Spending → Accounts → Quick transfer** |
| Spending → Accounts → Spending | Duplicate from an older save | Spending → Accounts → Quick transfer |
| Positions \`[1, 0]\` | Cards and Accounts swapped in the catalog | Accounts → Cards → Quick transfer |
| Positions without a snapshot | Original IDs cannot be recovered | Current catalog order |

The ordering step walks each list once. Removing a matched ID from the set also prevents a second copy from entering the result.

~~~ts
const visible = new Set(available)
const kept = saved.filter(id => visible.delete(id))
return [...kept, ...visible]
~~~

### Keyboard and screen reader checks

Move **Spending** above **Accounts** with \`Alt + ↑\`. Focus follows the same widget and the screen reader announces “Spending moved to position 1 of 3”. Pressing the shortcut again at the top produces no second save or announcement.

- [x] Restore the saved order after a reload and a catalog refresh.
- [x] Discard stale positions and recover a layout with no snapshot.
- [x] Check focus at both list boundaries at 320, 390 and 768 px.

**21 checks passed** across widget ordering (12), migration (6) and keyboard navigation (3). The first browser worker disconnected with three checks outstanding. The retry ran against the same commit.`,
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
    ai: {
      summary: [
        'Restore legacy positions against the previous catalog.',
        'Preserve the first occurrence of each visible widget.',
        'Check focus and announcements at both ends of the list.',
      ],
      review: `The old length check missed a replacement when one widget left and another arrived in the same release. The new lookup handles that case even when the catalog size stays constant.

**Migration** · A missing snapshot now produces an empty selection. The ordering function then uses the current catalog without assigning an old position to a different account widget.

**Keyboard review** · Moving the first item up returns the original array. The boundary test should also check that the live region stays quiet on the second key press.`,
    },
    feedback: { file: 1, text: 'This fixture catches two regressions at once. **Offers** has disappeared and **Spending** appears twice. The expected order keeps the first Spending entry and puts the new transfer widget at the end.' },
    note: 'The browser worker dropped during the first run. All 21 tests passed on retry with the same commit. I also checked focus at 320, 390 and 768 px.',
  },
  {
    id: 102, projectId: 102, title: 'Cache recent searches in the command palette',
    branch: 'feature/search', author: 7, reviewers: [3, 0], approved: 1, state: 'O',
    age: 1500, ticket: 106, pipeline: 'running',
    scan: { critical: 1, veryHigh: 12, medium: 23, low: 16, veryLow: 8 },
    testLog: 'PASS cache.test.ts (9)\nRUN workspace-switch.spec.ts\nWaiting for the delayed response from workspace A.',
    description: `## Cut repeat search latency while keeping workspaces isolated

Reopening the command palette now reuses recent queries from the active workspace. A late response from a previous session can no longer replace the current selection.

### Performance replay

We replayed the same 100 queries on the same laptop, including repeated terms, case changes and a switch between two workspaces.

| Measurement | Baseline | This branch | Difference |
| --- | --- | --- | --- |
| Repeat lookup at p95 | 184 ms | **12 ms** | 172 ms faster |
| Lookup requests | 100 | **38** | 62 fewer |
| Results served from memory | 0 | **62** | 62% of the trace |

> The 12 ms figure covers repeat lookups. A new term still waits for the first response. The cache holds up to **20 terms per workspace** for **60 seconds** each.

### Follow a query through the palette

1. \`palette.ts\` trims the input and folds case. “ Cards ” and “cards” resolve to one key. Whitespace alone returns an empty list.
2. \`cache.ts\` looks up that key inside the current workspace. A fresh entry returns immediately. An expired entry is removed before the next lookup.
3. The palette filters out archived items before storing the result. Updating an existing key moves it to the end of the eviction order.
4. \`useResults.ts\` checks the active session before updating either the results or the loading indicator.

### The round trip that exposed the race

Start a slow search for **Loans** in A, switch to B, then return to A and search for **Balance**. Both responses belong to A. Comparing workspace IDs alone would let the older response win.

~~~ts
const session = ++activeSession.current
const result = await search(workspaceId, term)
if (session === activeSession.current) setRows(result)
~~~

The same check runs in \`finally\` so the first request cannot clear the next request’s loading state.

### Verification

- [x] Pass all nine cache checks and replay the 100-query trace.
- [ ] Finish the delayed-response run with an empty palette in B.
- [ ] Confirm that **Latest balance** stays visible after the original Loans response arrives.
- [ ] Review the exact expiry boundary and eviction of the oldest key on query 21.`,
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
    ai: {
      summary: ['Keep results local to the active workspace.', 'Ignore a late response after the user switches back.', 'Check the exact expiry boundary.'],
      review: `The workspace key separates stored results. The session check serves a different purpose. It stops a request from an earlier visit to the same workspace from replacing a newer result.

**Remaining cases**

1. Advance the clock to exactly 60 seconds and verify that the next lookup misses.
2. Add a twenty-first query and confirm which entry leaves the cache.
3. Close the palette while the delayed response is still in flight.`,
    },
    feedback: { file: 1, text: 'Holding the response until after the workspace switch makes this reproducible. Please keep the **empty list** assertion before the second search so a stale suggestion cannot flash between results.' },
    note: 'I replayed the 100-query trace on the same laptop. The warm lookup is down to 12 ms at p95. I am waiting for the delayed-response run before signing off on workspace isolation.',
  },
  {
    id: 103, projectId: 103, title: 'Make MR approval badges accessible',
    branch: 'fix/approval-badges', author: 0, reviewers: [5, 2, 8], approved: 1, state: 'O',
    age: 2940, ticket: 3, pipeline: 'failed', scan: { high: 2, medium: 4, low: 1 },
    testLog: 'FAIL review-row.spec.ts · 320 px\nPending Approval increased the row height from 44 px to 64 px.\n17 passed, 1 failed.',
    description: `## Make approval changes audible without moving focus

Reviewers can now distinguish pending and approved requests by text and icon. Keyboard users keep their place on the approval action while the result is announced.

### What a reviewer hears

The previous live region wrapped the entire row. Pressing **Enter** caused VoiceOver to read the reviewer’s name and the action again, making it difficult to tell whether the approval had registered.

| Interaction | Visible feedback | Screen reader behavior |
| --- | --- | --- |
| Open a pending request | Clock and **Pending Approval** | Full status available in the cell |
| Activate Approve | Check and **Approved** | Announce the new status once |
| Continue with Tab | Focus advances from the action | Skip decorative icons |

### Component changes

- **ReviewRow.tsx** moves \`aria-live="polite"\` to the status cell. The author and button remain outside the announcement.
- **MRApprovalStatusBadge.tsx** derives the label, icon and color from the same approval value. The compact variant keeps the full wording.
- **review-row.spec.ts** captures both states at three widths and checks focus immediately after keyboard approval.

### Compact layout investigation

| Viewport | Pending | Approved | Observation |
| --- | --- | --- | --- |
| 320 px | **Failed** | Passed | Pending wraps and adds 20 px |
| 390 px | Passed | Passed | Both labels fit on one line |
| 768 px | Passed | Passed | Reviewer and action stay aligned |

> **17 passed, 1 failed.** At 320 px the row grows from 44 to 64 px. Accepting a new screenshot baseline would hide the shift when a user approves several requests in succession.

- [x] Verify the transition in VoiceOver and check the reviewer name at 200% zoom.
- [ ] Recheck the compact spacing with the full accessible label before updating the baseline.

Rejected requests still use a separate component. The follow-up will bring the third state into the shared badge once its wording is settled.`,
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
    ai: {
      summary: ['Announce status changes once.', 'Keep focus on the review action.', 'Resolve the compact layout failure before merge.'],
      review: `The live region now surrounds only the status value. Updating the badge leaves the reviewer name and action button in place.

**Failure analysis** · The pending label needs more width than the approved label. At 320 px the second line increases the row height by 20 px. Keep the full accessible name when adjusting the spacing.

Recheck the transition at 200% text size and confirm that the button remains reachable by keyboard.`,
    },
    feedback: { file: 1, text: 'The 390 px and 768 px snapshots pass. At **320 px** the text is visible, but the row grows from 44 to 64 px. Check the row height before accepting the new screenshot baseline.' },
    note: 'The labels read correctly in VoiceOver. The small-screen snapshot still needs a second look.',
  },
  {
    id: 104, projectId: 101, title: 'Consolidate shared button styles',
    branch: 'refactor/button-states', author: 3, reviewers: [0, 4], approved: 0, state: 'O',
    age: 23160, ticket: 4, pipeline: 'success',
    testLog: 'PASS button-states.spec.ts\nChecked 4 states across 2 themes and 3 viewport sizes.\n24 snapshots matched.',
    description: `## Align transfer actions from entry to confirmation

The transfer form and the review sheet now use the same button states in both themes. The confirmation action keeps its focus outline even when the sheet reaches the bottom edge of the screen.

### Where the two steps diverged

The form used fixed blues and the sheet dimmed the entire disabled button. On a dark sheet this faded the label along with the fill. The action container also clipped the outline on the last keyboard stop.

| State | Shared styling | What to inspect |
| --- | --- | --- |
| Default | \`action-default\` and \`on-action\` | Same label contrast on both steps |
| Keyboard focus | 2 px ring with a 3 px offset | All four edges remain visible |
| Pressed | \`action-pressed\` | Clear feedback while holding Confirm |
| Disabled | \`surface-disabled\` and \`text-disabled\` | Stable label when the pointer moves over it |

### Fit the action row around the device

The footer reserves 8 px for the ring and uses the larger of that allowance and the device inset. Adding both values left an oversized gap on phones with a home indicator.

~~~css
.actions {
  gap: 12px;
  padding: 8px;
  padding-bottom: max(8px, env(safe-area-inset-bottom));
}
~~~

At widths up to **360 px** the actions stack vertically. The content can scroll independently while the footer stays reachable. In forced colors the ring uses the system highlight.

### Visual review

**24 snapshots matched** across four interaction states, two themes and three viewport widths (320, 390 and 768 px).

- [x] Tab through the sheet with the last action at the scroll boundary.
- [x] Hold the pointer down before capturing the pressed state.
- [x] Confirm that disabled actions ignore hover and press styles.
- [ ] Ask Design to compare the pressed and disabled fills on the raised dark sheet.`,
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
    ai: {
      summary: ['Share the same button states across both steps.', 'Reserve space for the keyboard outline.', 'Compare pressed and disabled states in dark mode.'],
      review: `Both forms now use the same state tokens. The raised sheet still has a different background, so a passing comparison on the first screen alone would miss a contrast issue.

The new action padding leaves room for the focus outline. Check the last button again with the software keyboard open and the sheet scrolled to its lower edge.`,
    },
    feedback: { file: 1, text: 'The safe-area inset is larger than the default padding on my phone. Taking the larger value keeps the last action above the home indicator without adding the spacing twice.' },
    note: 'All 24 snapshots matched. Design is checking whether the pressed and disabled states are distinct enough on the dark sheet.',
  },
  {
    id: 105, projectId: 102, title: 'Add filters to notification history',
    branch: 'feature/inbox-filters', author: 0, reviewers: [4, 1], approved: 2, state: 'O',
    age: 5805, ticket: 101, pipeline: 'success', scan: 'clear',
    testLog: 'PASS inbox-history.spec.ts\nBack navigation, deep links and empty lists passed in Chromium and WebKit.',
    description: `## Return to the exact thread in a filtered inbox

Reading a notification and going back now restores the active filter and the first visible thread. The same inbox link also opens the correct view in a fresh tab.

### Why saving the scroll position failed

On page two of **Mentions**, open thread 18 and let three new mentions arrive. Restoring the previous pixel offset puts a different thread under the pointer. The list has moved even though the scroll position is identical.

The inbox now saves the first visible thread ID and its distance from the top of the list. After loading the page it finds that ID, scrolls to the item and reapplies the offset. If the thread has left the result set, the list returns to the top.

### Navigation contract

| Action | URL behavior | Where the reader lands |
| --- | --- | --- |
| Open a shared Mentions link | Read \`filter=mentions\` | First matching page |
| Switch to Assigned to me | Replace filter and remove \`cursor\` | Start of the new list |
| Go back from a thread | Restore the earlier URL | Saved thread and offset |
| Follow a retired filter | Fall back to All | First page of updates |
| Clear an empty list | Remove filter and cursor only | All updates in the same workspace |

> **Last unread item** — Marking the final item as read removes the scroll target. Keep Unread selected and offer **Show all updates** so the reader can choose when to leave the filter.

### Browser coverage

- [x] Return from thread 18 and verify that it is still in view.
- [x] Clear a filtered inbox after marking every item as read.
- [x] Open an old \`archived\` link and recover without a blank page.

The history checks passed in **Chromium and WebKit**. A second Back action returns to the preceding page without creating another entry for the restored filter.`,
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
    ai: {
      summary: ['Restore the selected filter from the URL.', 'Anchor scrolling to the thread ID.', 'Handle the last unread mention disappearing.'],
      review: `Using the thread ID avoids restoring the wrong row after a new notification arrives. The fallback also works when the selected item moves off the filtered page.

**Navigation check** · Open a mention from page two, mark it read, then go back twice. The first Back should restore the filtered inbox. The second should return to the preceding page without another filter entry in history.`,
    },
    feedback: { file: 3, text: 'I marked the last mention as read and returned to an empty list. The clear action now takes me back to all updates without losing the rest of the query string.' },
    note: 'Verified back navigation with both a single mention and a full page of results.',
  },
  {
    id: 106, projectId: 103, title: 'Add a guided setup for first-time contributors',
    branch: 'docs/first-run', author: 5, reviewers: [0, 3], approved: 2, state: 'M',
    age: 7340, ticket: 8, pipeline: 'success',
    description: `## Take a new contributor from checkout to a working board

The setup guide now ends with a working project, a populated ticket and a return trip to the board. A contributor can verify the entire path from a clean checkout without an account.

### Reproduce the first session

Start in the repository root with Node.js 22 and the committed lockfile. Use a fresh browser profile so saved project choices cannot mask an empty workspace.

~~~sh
node --version
npm ci
npm run dev
~~~

1. Open the local address printed by the preview server.
2. Under **Your first project**, confirm that three sample projects appear.
3. Open the first project and inspect a ticket. Check its assignee and milestone.
4. Return to the board and confirm that the selected filter is unchanged.

### Recovery paths added to the guide

| Symptom | First check | Recovery |
| --- | --- | --- |
| Install stops before startup | Active Node version | Switch to Node 22 and rerun the locked install |
| Local settings are missing | Workspace selection | Choose the sample workspace |
| Preview address is busy | Terminal output | Open the next available port |
| Welcome screen has no projects | Sample data | Restore the sample set and reload |

The welcome screen links directly to the guide. Its project buttons use the same IDs as the board, so the first selection opens the example described in the instructions.

**Clean checkout results** — Both macOS and Linux reached the sample board. The second pass removed the local settings file and repeated the flow using only the recovery instructions.`,
    changes: [
      ['docs/setup.md', 'docs: show the expected preview after installation', files.setup],
      ['src/welcome/Guide.tsx', 'feat: surface the setup guide on first launch', files.guide],
    ],
    question: 'Can someone verify the steps from a completely empty workspace?',
    reply: 'I tested a clean checkout twice. The preview opened without any manual configuration.',
    ai: {
      summary: ['Document the expected first preview.', 'Keep the guide reachable from an empty project.', 'Verify the recovery steps on a clean checkout.'],
      review: 'The guide now tells a contributor what should appear after startup. The welcome screen and the setup document use the same project names. Keep the missing-configuration example next to the command that produces the warning so readers can recover without leaving the page.',
    },
    feedback: { file: 1, text: 'The new heading matches the setup guide. I followed the steps in a fresh browser profile and reached the sample project without an account prompt.' },
    note: 'Verified the Node 22 instructions on macOS and Linux. Both clean installs reached the welcome screen. The recovery instructions also worked after removing the local settings file.',
  },
  {
    id: 107, projectId: 101, title: 'Keep the transfer summary visible on small screens',
    branch: 'fix/summary-layout', author: 1, reviewers: [4, 6], approved: 2, state: 'M',
    age: 8660, ticket: 11, pipeline: 'success', scan: 'clear',
    description: `## Keep the recipient and amount together at confirmation

The transfer summary now reserves room for the full amount and currency code. A long recipient can wrap independently without hiding the value a customer is about to confirm.

### The combination that broke the layout

A short recipient fit beside a large transfer. A long recipient fit beside a small transfer. The failure appeared when we combined a long name, a grouped amount and a locale that places the currency after the digits.

### Layout and formatting

- \`summary.css\` gives the recipient a flexible track and reserves the amount’s natural width. Both start on the same baseline.
- \`Amount.tsx\` formats the value once with \`Intl.NumberFormat\`. The visible amount and accessible label use that same string.
- At **360 px and below**, the gap drops from 12 to 8 px and the side padding drops from 16 to 12 px. The row gains 12 px of usable space.

| Viewport | Long recipient | Amount and currency | Confirm action |
| --- | --- | --- | --- |
| 320 px | Two lines | One line | Reachable |
| 390 px | One line | One line | Reachable |
| 768 px | One line | One line | Reachable |

### Localization pass

We checked the same value in Korean, English and French. The review covered digit grouping, currency placement and the space between the number and its code. Tabular digits keep successive amounts aligned.

> **Final check** — With text enlarged to 200%, the longest sample recipient still wraps inside its own column. The currency stays attached to the amount and the confirmation button remains reachable.`,
    changes: [
      ['src/transfer/summary.css', 'fix: allow the recipient to wrap on compact screens', files.summary],
      ['src/transfer/Amount.tsx', 'fix: keep the currency and amount on one line', files.amount],
    ],
    question: 'Can a long recipient name push the currency onto a separate line?',
    reply: 'The amount has its own grid track. I verified the longest sample name at 200% text size.',
    ai: {
      summary: ['Keep the amount and currency together.', 'Let the recipient wrap independently.', 'Test localized numbers at compact widths.'],
      review: 'The formatter now receives the active locale, which changes both separator placement and currency width. The compact grid gives the amount its own track. The longest useful regression case combines a multiword recipient, a large value and a currency symbol that follows the number.',
    },
    feedback: { file: 1, text: 'I checked the same value in Korean, English and French. The grouping and currency position follow the locale, and the amount stays on one line at 320 px.' },
    note: 'The final pass covered 320, 390 and 768 px widths. The long recipient wraps at the smallest width and the confirmation button stays reachable in all three cases.',
  },
  {
    id: 108, projectId: 102, title: 'Explore a compact navigation rail',
    branch: 'prototype/compact-rail', author: 2, reviewers: [3], approved: 0, state: 'C',
    age: 10140, ticket: 112, pipeline: 'canceled',
    description: `## Evaluate a 64 px navigation rail on the project board

We tested a compact sidebar to recover space for the project board. The extra width helped on dense boards, but four of six participants confused the repository and project destinations on their first task.

> **Closed after the study.** Keep labels visible by default. The prototype remains available for comparing the two layouts.

### What the prototype changed

| Property | Labeled sidebar | Compact rail |
| --- | --- | --- |
| Resting width | 236 px | 64 px |
| Space returned to the board | — | **172 px** |
| Keyboard focus | Labels always visible | Expand to 236 px on focus |
| Motion | Fixed width | 120 ms transition, disabled for reduced motion |

### First navigation task

Starting from a board, participants had to find the repository and then return to their project. We recorded where they paused before selecting a destination.

- **Pointer.** Four participants paused at the two similar icons before deciding which destination to open.
- **Keyboard.** Moving focus into the rail revealed the labels, but the first choice still required an exploratory key press.
- **Reduced motion.** Removing the transition made the width change immediate. It left the same recognition problem at rest.

### Decision for the next iteration

Keep the labeled sidebar for first visits. If we revisit the compact version, test it as an explicit preference for frequent users. Repeat the same first task and record wrong turns separately from time spent moving between screens.

The pipeline was canceled when the study closed. The default navigation remains unchanged.`,
    changes: [
      ['src/navigation/rail.css', 'prototype: compare an icon rail with the labeled sidebar', files.rail],
    ],
    question: 'How often did participants need to hover to identify a destination?',
    reply: 'Four people paused on the first task. I am closing the experiment and keeping the labeled version.',
    ai: {
      summary: ['Compare the 64 px rail with the labeled sidebar.', 'Check keyboard hints and reduced motion.'],
      review: 'The smaller rail gives the board more room, but the first navigation task now depends on recognizing icons. Keep the labeled sidebar as the default. A future compact mode should preserve the selected destination and expose the same labels to keyboard users.',
    },
    feedback: { file: 0, text: 'The transition felt smooth with a pointer. With the keyboard I had to stop at each icon to identify its destination. That matches the hesitation we saw in the first task.' },
  },
];

export const libraryReviews: ReviewStory[] = [
  {
    id: frontendId * 100, projectId: frontendId, title: 'Restore focus after closing a dialog',
    branch: 'feature/modal', author: 5, reviewers: [1, 0], approved: 1, state: 'O', age: 540,
    ticket: 105, pipeline: 'success', scan: 'clear',
    testLog: 'PASS dialog-focus.spec.ts\nVerified nested dialogs, removed triggers and Escape in Chromium, Firefox and WebKit.',
    description: `## Restore focus through nested repository dialogs

Closing a member picker now returns keyboard focus to the request dialog. Closing the request then returns focus to the original repository action without moving the page.

### Reproduce the lost return point

Open **Request repository** halfway down the list, then open **Members**. Both dialogs used to write to one saved trigger. The picker overwrote the page button, and closing the parent left focus on a control that had already disappeared.

| Step | Open dialogs | Expected focus after the action |
| --- | --- | --- |
| Open Request repository | Request | Inside the request |
| Open Members | Request → Picker | Inside the picker |
| Press Escape once | Request | **Members** |
| Press Escape again | None | **Request repository** |
| Confirm after the original button disappears | None | Repository section heading |

### Implementation notes

Each dialog records its own trigger when it opens. The innermost dialog consumes Escape before the event can reach its parent. Cleanup removes exactly one return point.

~~~ts
const trigger = triggers.pop()
const target = canReceiveFocus(trigger) ? trigger : heading
if (!target) return
target.focus({ preventScroll: true })
~~~

A detached button, a disabled action or a control inside an inert section falls back to the heading. The heading stays mounted through the list refresh and has its own visible focus ring.

### Browser pass

- [x] Dismiss the two dialogs in sequence in Chromium, Firefox and WebKit.
- [x] Remove the original action during confirmation and verify the fallback.
- [x] Compare the trigger’s vertical position before opening and after closing.
- [ ] Repeat the nested sequence with the **Close** button during final review.

> **Review focus** — Check the last visible row with the page scrolled halfway down. A correct focus target can still cause a disruptive jump if the browser scrolls it into view.`,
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
    ai: {
      summary: ['Restore one trigger per dismissal.', 'Skip detached, disabled and inert controls.', 'Keep the page at its current scroll position.'],
      review: `A single saved trigger was overwritten every time the member picker opened. The stack keeps both return points, so the first Escape returns to **Members** and the second returns to **Request repository**.

**Focus fallback** · The heading needs to remain mounted until cleanup finishes. Check the path where a successful request removes its trigger and refreshes the list.

**Browser coverage** · Repeat the sequence with the close button. It should restore the same target as Escape without scrolling the outer page.`,
    },
    feedback: { file: 1, text: 'I verified this sequence in WebKit with the page scrolled halfway down. The first Escape closes only the picker. Focus returns to **Members** and the underlying page keeps its scroll position.' },
    note: 'The nested dialog passes in Chromium, Firefox and WebKit. I also removed the original trigger while the confirmation was open and verified that the section heading received focus.',
  },
  {
    id: frontendId * 100 + 1, projectId: frontendId, title: 'Define semantic colors for elevated surfaces',
    branch: 'feature/tokens', author: 4, reviewers: [3, 2, 5], approved: 2, state: 'O', age: 1020,
    ticket: 104, pipeline: 'running', scan: { medium: 1, low: 3, veryLow: 2 },
    testLog: 'PASS theme.test.ts · 2 modes, 5 surface roles\nRUN overlay snapshots · checking the raised dialog over a dark canvas',
    description: `## Separate floating panels from the dark canvas

Menus, the command palette, popovers, dialogs and tooltips now share a surface color in each theme. A separate border color keeps nested panels distinguishable when two surfaces overlap.

### The hard case is a panel over another panel

On a bare canvas a darker background was enough to separate a dialog from the page. Opening the command palette over that dialog put two identical fills next to each other. The panel edge disappeared along the overlap.

| Role | Light theme | Dark theme | Used by |
| --- | --- | --- | --- |
| Canvas | Gray 50 | Gray 900 | Page background |
| Floating panel | White | Gray 800 | Five overlay types |
| Overlay border | Gray 100 | Gray 700 | Outer edges and dividers |
| Primary text | Gray 900 | Gray 50 | Titles and actions |
| Muted text | Gray 600 | Gray 300 | Hints and secondary labels |

### Palette and component changes

1. Add **Gray 700** and **Gray 800** to the shared ramp in \`colorTokens.ts\`. The existing canvas stays at Gray 900.
2. Resolve panel fill and divider independently in \`theme.ts\`. Each overlay consumes the same mapping when the theme changes.
3. Keep the palette steps typed so a missing shade is caught when the theme is assembled.

~~~ts
const panel = dark ? gray[800] : white
const divider = dark ? gray[700] : gray[100]
const canvas = dark ? gray[900] : gray[50]
~~~

### Review the overlap

- [x] Check the five surface roles in both modes.
- [x] Compare menu and tooltip fills after switching themes.
- [ ] Finish the raised-dialog snapshots over the dark canvas.
- [ ] Open the palette across the edge of a dialog and check both halves of its border at increased contrast.

> **Pending visual approval** — The token checks passed. The remaining comparison covers the edge that crosses from the canvas onto a raised card.`,
    changes: [
      ['src/foundations/theme.ts', 'refactor: assign floating surfaces by theme', files.surfaces],
      ['src/tokens/colorTokens.ts', 'feat: extend the gray ramp for dark surfaces', files.tokens],
    ],
    question: 'Is the floating panel color shared by the command palette and menus?',
    reply: 'Both now use the same token. The divider changes with the active theme as well.',
    ai: {
      summary: [
        'Trace semantic colors back to the base palette.',
        'Compare the canvas, floating panel and divider in both themes.',
        'Review the naming of shared surface roles with Design.',
      ],
      review: `The new gray steps give the dark theme three distinct layers. The canvas uses **Gray 900**, elevated surfaces use **Gray 800** and the divider uses **Gray 700**.

The menu, command palette and popover now resolve to the same surface role. That keeps their elevation consistent when the theme changes while an overlay is open.

**Items to verify**

1. Compare both sides of the dialog border over a raised card.
2. Check muted text against each surface at normal and increased contrast.
3. Keep the raw palette references in the theme mapping so future palette changes stay local.`,
    },
    feedback: { file: 1, text: 'The gap between **Gray 700** and **Gray 800** is easiest to see where the command palette overlaps a dialog. I checked both on the canvas and over a raised card. Please keep the border role separate from the panel fill.' },
    note: 'The menu and tooltip now match on both themes. I am leaving the final approval open until the overlay snapshots finish, especially the dialog over an already elevated surface.',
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

const replayCases = {
  retryLimit: [
    ['One persistent failure', 'Up to 8 retries', 'Stop after 3 retries'],
    ['Ten failing tasks', 'Up to 80 retries', 'Up to 30 retries'],
    ['A new task after recovery', '8 retries available', '3 retries available'],
  ],
  delayMs: [
    ['Result arrives at 120 ms', 'No hint', 'No hint'],
    ['Result arrives at 400 ms', 'No feedback while waiting', 'Hint visible for 220 ms'],
    ['Result arrives at 1 second', 'Hint visible for 400 ms', 'Hint visible for 820 ms'],
  ],
  pageSize: [
    ['24 records', 'One page', 'One page'],
    ['26 records', 'One page', '25 records, then 1'],
    ['100 records', 'One page', 'Four pages of 25'],
  ],
  maxAgeSeconds: [
    ['Entry age of 119 seconds', 'Reuse', 'Reuse'],
    ['Entry age of 120 seconds', 'Reuse', 'Refresh'],
    ['Entry age of 15 minutes', 'Refresh', 'Refresh'],
  ],
  parallelJobs: [
    ['Four items queued', 'All four start', 'All four start'],
    ['Twelve items queued', 'All twelve start', 'Four active, eight waiting'],
    ['One slow item in a full queue', 'Eleven other slots', 'Three other slots'],
  ],
  batchSize: [
    ['10 updates', '10 refreshes', 'One full batch'],
    ['11 updates', '11 refreshes', 'One full batch and a final item'],
    ['100 updates', '100 refreshes', '10 full batches'],
  ],
  historySize: [
    ['Six distinct entries', 'Oldest entry removed', 'All six retained'],
    ['Sixteen distinct entries', 'Five retained', 'Fifteen retained'],
    ['Reopen the first of ten', 'Outside the saved list', 'Move it back to the top'],
  ],
  previewTimeoutMs: [
    ['First frame at 800 ms', 'Ready', 'Ready'],
    ['First frame at 2 seconds', 'Preview timed out', 'Ready with 1 second to spare'],
    ['No frame after 4 seconds', 'Timeout at 1.5 seconds', 'Timeout at 3 seconds'],
  ],
};

const boundaryChecks = {
  retryLimit: 'A task that succeeds on the last attempt should leave the queue immediately. Start a second task and verify that it still has its full retry budget.',
  delayMs: 'Test the two sides of the delay with a controlled clock. A result just before the timer fires should cancel the hint. A slower result should show the hint only once.',
  pageSize: 'Compare the last ID of one page with the first ID of the next. Insert a new record between requests and confirm that back navigation still restores the original selection.',
  maxAgeSeconds: 'Read the same entry one second before expiry and again at the boundary. The first lookup should reuse the cached value and the second should fetch a fresh copy.',
  parallelJobs: 'Hold the first job open while the remaining jobs finish. A free slot should accept the next item even when the first one is still running.',
  batchSize: 'Compare an exact multiple of the batch size with a stream that has one extra record. The final flush should deliver that record once and leave the queue empty.',
  historySize: 'Revisit an item near the end of the list before adding another entry. The revisited item should move to the top and the oldest untouched entry should leave the list.',
  previewTimeoutMs: 'Start a second preview before the first timer expires. Dismissing the first preview should leave the second visible until its own deadline.',
};

type Repository = { id: number; name: string; mrCount: number; branchCnt: number };
const scanFindingsByMr: Record<number, Partial<SecuritySeverityCounts>> = {
  10401: { high: 1, medium: 3, low: 2, veryLow: 3 },
  10800: { low: 2, veryLow: 1 },
  11001: { veryHigh: 2, high: 4, medium: 8, low: 3 },
  11200: { critical: 1, high: 3, medium: 7, low: 9, veryLow: 4 },
  11501: { medium: 2, low: 3 },
  11700: { veryHigh: 1, high: 2, low: 5 },
  11801: { high: 3, medium: 6, low: 4, veryLow: 1 },
};
const archive = new Map<number, ReviewStory[]>();
export function storiesFor(repo: Repository): ReviewStory[] {
  const cached = archive.get(repo.id);
  if (cached) return cached;
  const list = [...featured, ...libraryReviews].filter(item => item.projectId === repo.id);
  const areas = repo.name.includes('api') || repo.name.includes('backend')
    ? ['exports', 'webhooks', 'reports', 'notifications', 'imports', 'subscriptions', 'jobs']
    : ['search', 'notifications', 'widgets', 'reports', 'previews', 'activity', 'suggestions'];
  for (let i = list.length; i < repo.mrCount - 1; i++) {
    const [subject, option, before, after, reason, question, reply, testPlan] = topics[(i + repo.id) % topics.length];
    const area = areas[i % areas.length];
    const author = (repo.id + i) % members.length;
    const open = i < Math.min(3, repo.branchCnt - 3);
    const state = open ? 'O' : i % 5 ? 'M' : 'C';
    const title = subject + ' for ' + area;
    const verification = testPlan.replace('{value}', String(after)).replace('{next}', String(after + 1));
    const boundary = boundaryChecks[option];
    const changes: Change[] = [['src/' + area + '/settings.ts', 'fix: ' + title.toLowerCase(), files.settings(area, option, before, after)]];
    if (open) {
      changes.push(['src/' + area + '/settings.test.ts', 'test: check ' + area + ' defaults and workspace overrides', files.settingsTests(area, option, after)]);
    }
    const outcome = state === 'C' ? '**Closed without merging.** The release keeps the existing default of ' + before + '.'
      : state === 'M' ? '**Merged.** Verified both workspaces after reopening the project. Each retained the expected value and source.'
      : i === 1 ? '**Integration in progress.** All six settings checks passed. The replay is still running.'
      : '**Ready for review.** All six settings checks and the integration replay passed. The adjacent module kept its existing defaults.';
    const description = [
      '## ' + title,
      reason,
      'The patch changes `' + option + '` from **' + before + '** to **' + after + '** in `' + repo.name
        + '/src/' + area + '/settings.ts`. Workspaces with an explicit positive integer keep their chosen value.',
      '### Expected behavior under load',
      [
        '| Scenario | Previous default | Proposed default |',
        '| --- | --- | --- |',
        ...replayCases[option].map(row => '| ' + row.join(' | ') + ' |'),
      ].join('\n'),
      '### Workspace isolation',
      [
        '1. Set `' + option + '` to **' + (after + 1) + '** in Alpha. Check that the resolver reports `workspace`.',
        '2. Open Beta without an override. Expect **' + after + '** from `default`.',
        '3. Repeat in Alpha with zero, a negative number, a fraction and `NaN`. Each should fall back to **' + after + '**.',
      ].join('\n'),
      '### Integration replay',
      verification + ' ' + boundary,
      '> ' + outcome,
    ].join('\n\n');
    const id = repo.id * 100 + i;
    list.push({
      id, projectId: repo.id, title, branch: 'fix/' + area + '-' + option.toLowerCase(),
      author, reviewers: [(author + 1) % members.length, (author + 3) % members.length],
      approved: open ? i % 3 : state === 'M' ? 2 : 0, state, age: 1200 + i * 430 + repo.id % 60,
      pipeline: open ? (i === 1 ? 'running' : 'success') : undefined,
      scan: open ? scanFindingsByMr[id] ?? 'clear' : undefined,
      testLog: open ? 'PASS ' + area + '/settings.test.ts · 6 checks\n' + (i === 1 ? 'RUN ' : 'PASS ') + area + ' integration · ' + verification : undefined,
      description,
      changes,
      question, reply,
      ai: {
        summary: [subject + ' in ' + area + '.', 'Reject invalid overrides before applying workspace settings.', verification],
        review: 'The new default for `' + option + '` changes from **' + before + '** to **' + after + '** in ' + area
          + '. Workspaces with a positive integer override keep their current value. The source field makes it possible to distinguish the two cases during review.'
          + '\n\n**Boundary case** · ' + boundary,
      },
      feedback: {
        file: open ? 1 : 0,
        text: open
          ? 'The fractional value is worth keeping in this test. A simple positivity check would accept it. The assertion also verifies that the fallback reports `default` as its source.'
          : 'I compared the ' + area + ' settings in two workspaces. The first kept its custom value. Removing the override in the other one restored `' + option + ' = ' + after + '`.',
      },
      note: state === 'C' ? 'Closing this proposal. We will keep ' + option + ' at ' + before + ' for this release.'
        : state === 'M' ? 'Verified the ' + area + ' change on a clean workspace and one with saved preferences. Both used the expected source after reopening the project.'
        : i === 1 ? 'The six settings checks passed. I am waiting for the integration run before the final approval.'
        : 'I replayed the original ' + area + ' issue with both defaults. The new value resolves it. I also checked the neighboring module and its settings stayed unchanged.',
    });
  }
  list.push(largeReview(repo));
  archive.set(repo.id, list);
  return list;
}

export const updatedMinutes = (story: ReviewStory) => story.updated ?? [8, 0, 44, 13, 60, 205, 1, 605][story.id - 101] ?? Math.floor(story.age * 0.56);

// Automated checks run when the MR opens, even if the next review is days later.
export const automatedReviewMinutes = (story: ReviewStory) => ({
  scanStarted: story.age - 1,
  scanFinished: story.age - 4,
  aiReview: story.age - 6,
});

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

// The author pushes the final revision. Earlier work is shared by the branch contributors.
export function commitAuthor(story: ReviewStory, index: number) {
  if (index % 3 === 0) return members[story.author];
  const contributors = members.filter((_, id) => id !== story.author && !story.reviewers.includes(id));
  return !contributors.length
    ? members[story.author]
    : contributors[(story.id + index - 1) % contributors.length];
}

export function commitPushMinutes(story: ReviewStory, index: number) {
  const count = story.subjects?.length ?? story.changes.length;
  const progress = 0.64 - (0.6 * index) / Math.max(1, count - 1);
  return index === 0 ? pushMinutes(story) : eventMinutes(story, progress);
}

export function storyCommitId(story: ReviewStory, index = 0) {
  // Preserve the original commit links and reserve a larger range for grouped changes.
  const seed = story.id * (story.subjects ? 100 : 10);
  return (Math.imul(seed + index, 0x9e3779b1) >>> 0).toString(16).padStart(8, '0').repeat(5);
}

export function storyCommits(story: ReviewStory) {
  const subjects = story.subjects ?? story.changes.map(([, title]) => title);
  return subjects.map((title, i) => {
    const author = commitAuthor(story, i);
    // Initial work predates the review. Keep the latest push aligned with its pipeline.
    const initial = i >= Math.ceil(subjects.length / 2);
    const minutes = initial
      ? Math.max(story.age, pushMinutes(story) + 1440) + (i - 1) * 35
      : commitPushMinutes(story, i);
    const timestamp = date(0, minutes);
    const id = storyCommitId(story, i);
    return {
      id, short_id: id.slice(0, 8), title, message: title,
      parent_ids: i + 1 < subjects.length ? [storyCommitId(story, i + 1)] : [],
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
