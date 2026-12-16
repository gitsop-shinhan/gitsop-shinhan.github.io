import { date } from './common.ts';
import { currentUser, members } from './team.ts';

// Newest first. Member indices match the project team and review fixtures.
const seeds: Record<number, [minutesAgo: number, author: number, message: string][]> = {
  // Mobile Banking Redesign
  1: [
    [780, 1, 'All three shortcuts now open the selected account. Closing this one.'],
    [905, 3, 'Checked the joint account and the savings account on the same device.'],
    [1080, 1, 'Please try switching accounts before opening the transaction list.'],
  ],
  2: [
    [18, 6, 'Reset also works after a second sign-in. Ready for the home screen review.'],
    [39, 0, 'The reset action now clears just the saved order. Hidden balances stay hidden.'],
    [71, 1, 'Can we confirm that Reset leaves the privacy settings alone?'],
    [156, 6, 'The keyboard announcement reads “Spending, position 1 of 3” on my phone.'],
    [243, 0, 'I kept focus on the moved widget and added the new position to the announcement.'],
    [280, 1, 'Moving a tile with the keyboard sends focus back to the first item.'],
    [610, 6, 'A new widget goes at the end even if the old list had a duplicate.'],
    [922, 0, 'The migration now skips unknown IDs and keeps the first copy of each widget.'],
    [1080, 6, 'Reproduced with Offers pinned between Accounts and Spending.'],
    [2410, 1, 'What order should we use if a widget disappears after an upgrade?'],
    [3180, 0, 'I started with Accounts, Quick transfer and Spending as the default order.'],
  ],
  3: [
    [43, 8, 'At 320 px the approval badge still wraps. I attached the measurements to the MR.'],
    [95, 5, 'The screen reader announces the approval count once now.'],
    [218, 0, 'I removed the duplicate label from the check icon.'],
    [450, 8, 'Can we test with enlarged text as well?'],
    [875, 5, 'Approved and Pending need distinct labels even with color turned off.'],
  ],
  4: [
    [362, 3, 'I added examples for keyboard focus and disabled buttons.'],
    [488, 4, 'The compact button still needs a visible focus ring on dark surfaces.'],
    [640, 3, 'Primary and secondary actions now share the same pressed state.'],
    [1002, 1, 'Let’s compare the buttons on Home and the transfer confirmation screen.'],
  ],
  6: [
    [61, 2, 'The balance briefly reappears when I switch profiles.'],
    [140, 0, 'The preference is scoped to the active profile. I will check the first render.'],
    [353, 2, 'Cold launch looks good on Android.'],
    [718, 0, 'Added a case for returning from the background.'],
    [1282, 1, 'Please include the account preview in the privacy check.'],
    [1581, 2, 'The home balance is hidden, but the preview still shows the amount.'],
    [2160, 0, 'I can reproduce this after closing the app from the account screen.'],
  ],
  7: [
    [820, 8, 'I can cover the small screen and large text combinations.'],
    [991, 4, 'The pilot list includes two older phones and the latest Pro model.'],
  ],
  8: [[1592, 5, 'A new contributor followed the guide from a clean checkout without help.']],
  10: [
    [45, 4, 'The remaining daily allowance now updates after a cancelled transfer.'],
    [88, 0, 'Please repeat with two transfers for the same amount.'],
    [164, 1, 'The daily limit message is clear. The per-transfer message needs the currency.'],
    [387, 4, 'Exactly at the limit passes. One cent above it is blocked.'],
    [720, 0, 'I added separate examples for daily and single-transfer limits.'],
    [1755, 1, 'Which limit takes precedence when both are exceeded?'],
  ],
  11: [
    [1160, 6, 'Verified on the smaller phone. The amount and confirm button stay visible.'],
    [1410, 1, 'I moved the fee breakdown above the fixed action row.'],
    [1785, 6, 'The keyboard covers the total when I edit the memo.'],
  ],
  12: [[1650, 0, 'Please group the pilot reports by Android version.']],

  // GitSOP Design System
  101: [
    [160, 4, 'The inbox now keeps the selected filter when you return from a notification.'],
    [186, 1, 'Verified back navigation with a single mention and a full page of results.'],
    [253, 0, 'The selected tab and the page cursor now live in the same history entry.'],
    [348, 4, 'Back takes me to All after opening the third unread item.'],
    [425, 1, 'Clearing the filter restores my previous scroll position.'],
    [684, 0, 'I added a separate empty state for a filter with no matches.'],
    [782, 4, 'Reading the last mention should leave the Mentions tab selected.'],
    [971, 1, 'Please check the unread count after marking a whole page as read.'],
    [1347, 0, 'The first pass includes All, Unread and Mentions.'],
  ],
  102: [
    [14830, 2, 'The final inventory has examples for all three sidebar widths.'],
    [15184, 0, 'I added the collapsed project menu to the comparison.'],
  ],
  103: [
    [424, 5, 'The remaining legacy aliases are all in the compatibility theme.'],
    [677, 4, 'Confirmed that archived screens still resolve their old token names.'],
    [836, 8, 'I checked both themes against the previous release.'],
    [1130, 4, 'Found two aliases for the same divider. Both now point to border.secondary.'],
    [1680, 5, 'Please keep the old names available for one release.'],
    [2195, 4, 'The first mapping covers text, borders and neutral surfaces.'],
  ],
  104: [
    [134, 7, 'The menu now has a clear edge over the raised card in dark mode.'],
    [202, 4, 'I separated the overlay background from the card background.'],
    [456, 7, 'The menu and the card are using the same token in the nested example.'],
    [1440, 4, 'The preview now includes a drawer, a menu and a modal.'],
  ],
  105: [
    [50, 3, 'Escape restores focus to the trigger even after the list has been reordered.'],
    [78, 5, 'I added a fallback to the next row if the opener is removed.'],
    [205, 3, 'Deleting the selected row makes the original trigger disappear.'],
    [373, 5, 'The nested picker now closes before the parent dialog.'],
    [592, 1, 'Can we cover Escape in a nested dialog?'],
    [801, 3, 'Tab and Shift+Tab both stay inside the dialog.'],
    [993, 5, 'The return target is captured before the dialog opens.'],
  ],
  106: [
    [24, 7, 'The workspace switch and delayed response cases are in the latest revision.'],
    [48, 3, 'Confirmed that the previous workspace never flashes while the new list loads.'],
    [83, 2, 'I checked the request log. Reopening the same query produces a cache hit.'],
    [126, 5, 'The cold search still sends just one request.'],
    [205, 7, 'I moved the pending request check ahead of the network call.'],
    [290, 2, 'Two quick presses of Enter start identical requests.'],
    [351, 3, 'The loading indicator is stable when the first request completes late.'],
    [456, 7, 'Added a request sequence so the last query always owns the result list.'],
    [538, 3, 'I typed “card”, then “cards”. The shorter query finished last and replaced the list.'],
    [650, 5, 'Can we hold the first response until the second search finishes?'],
    [779, 2, 'The timeout path clears the pending entry. Retrying succeeds.'],
    [855, 7, 'Failed responses are no longer stored.'],
    [948, 2, 'A temporary failure returned an empty list for the full cache window.'],
    [1058, 3, 'A genuine empty result should still be reusable.'],
    [1180, 7, 'Empty results and failed requests now have separate test cases.'],
    [1308, 5, 'Do we want to keep empty results when there are no matches?'],
    [1467, 2, 'The oldest query drops out after the twenty-first distinct search.'],
    [1573, 7, 'The limit is twenty entries per workspace. Reusing a query moves it to the front.'],
    [1649, 3, 'I would keep the most recent searches when the list fills up.'],
    [1738, 2, 'How much history should the palette retain during a long session?'],
    [1879, 7, 'Expired entries are removed before a fresh lookup.'],
    [1954, 5, 'At the exact expiry time I still get the old title.'],
    [2072, 7, 'The expiry check now uses the same clock as the lookup.'],
    [2168, 2, 'A rename should appear after the next refresh window.'],
    [2231, 3, 'Archived repositories are gone from the results.'],
    [2345, 7, 'I filter archived entries before saving the list.'],
    [2460, 3, 'One archived project still appears when I repeat the search.'],
    [2618, 5, 'The two workspaces now return different results for “mobile”.'],
    [2800, 7, 'Each workspace now owns a separate result map.'],
    [2924, 2, 'Switching projects reuses the first workspace’s suggestions.'],
    [3104, 3, 'Uppercase and lowercase searches return identical matches.'],
    [3268, 7, 'I trim the query and normalize case before looking for a match.'],
    [3409, 1, 'Can we reuse the last result when someone reopens the command palette?'],
  ],
  107: [
    [58, 6, 'The shortcut guide now lists the keys that work inside the board.'],
    [113, 5, 'The slash shortcut is already reserved for global search.'],
    [336, 6, 'I found a conflict between quick search and the board filter.'],
  ],
  108: [
    [31, 4, 'The revised outline is visible over both menu backgrounds.'],
    [90, 0, 'I updated the disabled state in the dark theme preview.'],
    [197, 7, 'The disabled input and placeholder are difficult to tell apart.'],
    [280, 4, 'The primary button passes on the dark surface now.'],
    [386, 7, 'I added the contrast readings to the review notes.'],
    [553, 0, 'Can we check secondary text on the raised panel too?'],
    [740, 4, 'Default text is clear. The focus outline needs another pass.'],
    [994, 7, 'I started with the form controls and the navigation menu.'],
  ],
  109: [[617, 7, 'I will include a before and after example for each renamed token.']],
  112: [
    [15140, 2, 'We kept the full sidebar. The compact layout is saved for a later study.'],
    [15450, 1, 'Three participants missed the project switcher in the compact version.'],
    [16210, 2, 'Both navigation variants are ready for the walkthrough.'],
  ],
  113: [
    [918, 6, 'The exported names match the design library.'],
    [1437, 1, 'The neutral scale is available in the preview package.'],
    [1840, 6, 'The two lightest steps need distinct names in the palette.'],
    [2212, 1, 'I added samples over both white and raised surfaces.'],
    [2682, 4, 'Please include the subtle border color in the export.'],
  ],

  115: [
    [670, 5, 'Arrow keys skip disabled tabs and wrap at both ends.'],
    [1320, 2, 'Tab now moves straight from the active tab into its panel.'],
    [1530, 5, 'I had to tab through every heading to reach the panel.'],
  ],
  116: [
    [3240, 7, 'Checked the disabled buttons on both the page and the drawer.'],
    [4110, 0, 'The disabled state now uses the same text token in both themes.'],
  ],
  117: [
    [5180, 4, 'The outer ring stays visible against the primary button.'],
    [5520, 3, 'I added a two-pixel offset to the focus ring examples.'],
    [6020, 8, 'The ring blends into the button when both use the primary color.'],
    [6210, 3, 'The preview covers links, buttons and text fields.'],
  ],
  118: [
    [16300, 6, 'Opening a ticket from the board keeps Board selected.'],
    [16970, 2, 'I updated the route match to include nested ticket paths.'],
    [18050, 0, 'The sidebar loses its selection when I open a ticket.'],
  ],
  119: [
    [19110, 8, 'The screen reader announces each destination once with the sidebar collapsed.'],
    [20390, 4, 'I reused each menu title as the accessible name of its icon.'],
  ],
  120: [[21940, 0, 'Added the expanded and collapsed widths to the layout guide.']],
  121: [
    [24520, 3, 'Back and Forward both restore the open project menu now.'],
    [25780, 5, 'Menu state is saved with each history entry.'],
  ],
  122: [
    [74, 7, 'The tooltip flips above the cursor in the bottom corner. Can we check it at 200% zoom too?'],
    [218, 0, 'The placement now uses the full height of the title and body.'],
    [380, 7, 'The last line gets clipped when I hover over the rightmost card.'],
  ],
  123: [
    [124, 8, 'Pending and Running are easy to distinguish now. I still need to check the disabled state.'],
    [505, 6, 'I added examples of each badge on both table and card backgrounds.'],
    [900, 3, 'The warning badge looks washed out on dark rows.'],
    [1410, 6, 'The status palette is ready for review in both themes.'],
  ],
  124: [
    [62, 1, 'Does the first invalid field get focus when several fields are empty?'],
    [294, 0, 'Each field now references its own error message. Please try submitting the form twice.'],
  ],

  // Data Platform
  201: [
    [867, 2, 'Both consumers accepted the published schema.'],
    [1370, 1, 'The examples now include missing optional fields.'],
    [1916, 5, 'Event time is required. Ingestion time is added by the collector.'],
    [2311, 2, 'Which timestamp should downstream reports use?'],
  ],
  202: [
    [749, 0, 'All source versions are listed in the registry.'],
    [937, 6, 'The mobile source now declares its time zone.'],
  ],
  203: [
    [407, 6, 'Backfill finished. Counts match across all seven partitions.'],
    [528, 2, 'The second run skipped the six partitions that had already completed.'],
    [735, 4, 'Yesterday’s partition was missing the final batch.'],
    [870, 6, 'I restarted just the incomplete partition.'],
    [1108, 2, 'The checkpoint is written after each successful day.'],
    [1573, 4, 'Can we resume if the import stops halfway through?'],
  ],
  204: [
    [38, 5, 'The replay picked up all four delayed events.'],
    [111, 0, 'I extended the test window across midnight.'],
    [190, 5, 'The last event belongs to yesterday even though it arrived today.'],
    [374, 0, 'Duplicates are skipped by event ID on the second pass.'],
    [582, 2, 'Please replay the same batch twice before comparing the totals.'],
    [711, 5, 'The delayed batch is ready in the sample dataset.'],
    [901, 0, 'I split out the records that arrived after the cutoff.'],
  ],
  205: [[1042, 7, 'Missing region codes are limited to the oldest import. The report shows them as Unknown.']],
  206: [
    [12, 8, 'The daily summary now matches the distinct session count.'],
    [42, 6, 'The retry sample stayed at 48 sessions on the third run.'],
    [87, 0, 'I added a comparison for retries, reconnects and a clean import.'],
    [108, 1, 'Can we keep the clean import as the reference for the next release?'],
    [149, 8, 'The tablet and phone sessions remain separate now.'],
    [224, 0, 'The session key includes the device when the source supplies one.'],
    [301, 6, 'Two devices started at the same second and were counted as one.'],
    [405, 1, 'The mobile sample includes a second device under the same account.'],
    [518, 8, 'I checked the anonymous sessions too. No records were dropped.'],
    [697, 0, 'Rows with no session ID bypass the match and stay in the audit list.'],
    [785, 8, 'What happens when the client never sends a session ID?'],
    [907, 6, 'The import now handles a missing end event without extending the next visit.'],
    [1002, 0, 'I capped the open session at the inactivity threshold.'],
    [1081, 1, 'A browser closed without signing out should still have a bounded session.'],
    [1150, 8, 'The overnight sample now appears once in the weekly view.'],
    [1275, 6, 'I reused the original start time when the event crosses midnight.'],
    [1380, 1, 'We should attribute the visit to the day it started.'],
    [1452, 8, 'The daily split is counting one session on both sides of midnight.'],
    [1547, 0, 'I added a fixture that crosses the local date boundary.'],
    [1621, 6, 'The UTC sample passes. Can we try a local midnight next?'],
    [1790, 8, 'The tie case is stable over five replays.'],
    [1881, 0, 'Sequence number now breaks ties between identical timestamps.'],
    [2012, 6, 'Two reconnect events share the same millisecond.'],
    [2264, 1, 'Keep the earliest start and the last confirmed end.'],
    [2335, 8, 'Should we keep the first or last version of a repeated session?'],
    [2497, 0, 'The source ID has been added to the grouping key.'],
    [2620, 6, 'The app and web samples use overlapping ID ranges.'],
    [2890, 1, 'Please compare the two sources independently first.'],
    [3070, 8, 'The difference is concentrated in the reconnect sample.'],
    [3180, 0, 'I counted 51 rows for 48 visits in the pilot data.'],
    [3431, 6, 'A reconnect can resend the previous start event.'],
  ],
  207: [
    [55, 3, 'The two remaining differences are late adjustments.'],
    [184, 8, 'I separated refunds from completed payments in the reconciliation sheet.'],
    [374, 2, 'The source dashboard excludes reversals from gross volume.'],
    [660, 8, 'The transaction count matches, but the amount is still off.'],
    [806, 3, 'Please compare both the record count and the total amount.'],
  ],
  208: [
    [335, 7, 'The overnight feed normally arrives fifteen minutes later.'],
    [712, 0, 'I will compare alert windows for the hourly and nightly jobs.'],
  ],
  209: [
    [28, 2, 'The busiest interval still shows the spike in the combined chart.'],
    [124, 1, 'I merged the buckets before calculating the overall percentile.'],
    [246, 4, 'Averaging the regional percentiles hides the slowest requests.'],
    [451, 1, 'The first chart shows p50, p95 and p99 by region.'],
  ],
  210: [[465, 8, 'Please shade planned maintenance separately from service interruptions.']],
  212: [
    [965, 0, 'I will use the project time zone for the Monday export.'],
    [1140, 1, 'The weekly report should cover Monday through Sunday.'],
  ],
  213: [
    [828, 5, 'I have a reference export with a partial final day.'],
    [914, 3, 'Please include a week with no transactions in one region.'],
    [1341, 5, 'The first comparison will use the regional summary and the CSV export.'],
  ],
  215: [[1338, 4, 'The rehearsal will use a copy of last week’s smallest partition.']],
};

function ticketComment(taskId: number, id: number, author: typeof currentUser, message: string, created: string, parentId = 0) {
  return {
    id, taskId: String(taskId), context: 'PROJECT', actor: 'USER', object: 'TICKET_COMMENT', action: 'CREATED',
    userId: author.userId, userNm: author.name, userprofile: author.userProfiles,
    createDttm: created, updateDttm: created, comments: { id, message, parentId },
  };
}

// Keep timestamps and thread IDs stable while navigating between project views.
const commentsByTask = new Map(Object.entries(seeds).map(([key, entries]) => {
  const taskId = Number(key);
  return [taskId, entries.map(([minutes, author, message], index) =>
    ticketComment(taskId, 10_000_000 + taskId * 100 + index, members[author], message, date(0, minutes)))];
}));
let nextCommentId = Date.now();

export function ticketCommentEvents(taskId: number) {
  return commentsByTask.get(taskId) ?? [];
}

export function addTicketComment(taskId: number, body: unknown) {
  const input = body as { message?: string; parentId?: number } | undefined;
  const message = input?.message?.trim();
  if (!message) throw new Error('Invalid ticket comment');

  const comments = ticketCommentEvents(taskId);
  const event = ticketComment(taskId, nextCommentId++, currentUser, message, date(), input?.parentId);
  comments.unshift(event);
  commentsByTask.set(taskId, comments);
  return event;
}
