import { releaseChanges, type Platform } from './large-review-files.ts';
import type { ReviewStory } from './review-stories.ts';
import { members } from './team.ts';

type Release = {
  readyForMerge?: { author: number; reviewers: number[]; age: number };
  platform: Platform;
  feature: string;
  title: string;
  problem: string;
  check: string;
  // Each stream owns a separate revision counter and a domain-specific measure.
  streams: string[];
  summary: Record<string, string>;
};

const releases: Record<string, Release> = {
  'gitsop-frontend': {
    platform: 'web', feature: 'review-workspace',
    title: 'Unify the review workspace across code, discussions and delivery checks',
    problem: 'Opening a second branch while the first was loading could pair the new diff with the previous approval count. Reviewers had to refresh each tab before deciding whether to merge.',
    check: 'Switch branches during a pipeline retry. Keep the selected file and its thread open, then verify that only the second branch can enable Merge.',
    streams: ['diff.changedLines', 'threads.unresolved', 'approvals.requiredVotes', 'commits.aheadBy', 'jobs.running', 'findings.openIssues', 'tickets.linked', 'merge.blockers'],
    summary: {
      readyToMerge: 'requiredVotes === 0 && running === 0 && blockers === 0 && unresolved === 0',
      needsReview: 'unresolved > 0 || openIssues > 0',
      changeSize: 'changedLines',
    },
  },
  'gitsop-backend': {
    platform: 'service', feature: 'delivery-ledger',
    title: 'Rebuild delivery history from repository events and pipeline retries',
    problem: 'After a runner reconnect, the first attempt occasionally replaced the retry in delivery history. A nightly rebuild was the only way to recover the final result.',
    check: 'Send the completion of attempt one after attempt two has passed. Check the branch tip and the published artifact count against the retry.',
    streams: ['pushes.commits', 'queues.waiting', 'workers.active', 'attempts.retries', 'artifacts.bytes', 'checks.passed', 'releases.published', 'history.entries', 'retention.expired'],
    summary: {
      activeBuilds: 'waiting + active',
      completedChecks: 'passed',
      storedArtifacts: 'Math.max(0, published - expired)',
      retryShare: 'retries / Math.max(1, retries + passed)',
    },
  },
  'gitsop-admin-frontend': {
    platform: 'web', feature: 'access-review',
    title: 'Consolidate team access reviews and bulk membership changes',
    problem: 'The review drawer and the membership grid read different revisions of a team. After a bulk edit, stale selections could return on the next page.',
    check: 'Remove a member in the drawer, change teams and return through browser history. The removed row must stay out of the selection.',
    streams: ['teams.members', 'requests.pending', 'roles.assigned', 'invitations.sent', 'exceptions.expiring', 'reviews.overdue', 'selection.checked', 'audit.entries'],
    summary: {
      remainingReviews: 'pending + overdue',
      requiresEscalation: 'expiring > 0 || overdue > 0',
      canApply: 'checked > 0 && checked <= members',
    },
  },
  'gitsop-admin-backend': {
    platform: 'service', feature: 'directory-sync',
    title: 'Migrate organization imports to resumable directory reconciliation',
    problem: 'Restarting an interrupted import repeated assignments for completed departments. Operations could not distinguish new members from replayed rows.',
    check: 'Interrupt an import between two departments. Resume the exact batch twice and compare the final group totals with a clean import.',
    streams: ['imports.batches', 'units.departments', 'members.active', 'groups.mapped', 'assignments.applied', 'conflicts.unresolved', 'removals.archived', 'exports.records'],
    summary: {
      processed: 'applied + archived',
      canPublish: 'unresolved === 0 && mapped > 0',
      requiresReview: 'unresolved > 0',
    },
  },
  'gitsop-data': {
    readyForMerge: { author: 0, reviewers: [3, 5, 6], age: 3 * 1440 + 120 },
    platform: 'data', feature: 'engineering-metrics',
    title: 'Recompute engineering metrics from incremental event partitions',
    problem: 'A late merge event forced a rebuild of every daily report. The corrected totals appeared in the trend chart before the repository breakdown caught up.',
    check: 'Backfill one reporting day and compare repository totals with the weekly rollup. Adjacent partitions must keep their published revisions.',
    streams: ['ingestion.events', 'commits.uniqueAuthors', 'reviews.leadMinutes', 'merges.completed', 'pipelines.durationMs', 'deployments.frequency', 'failures.incidents', 'rollups.repositories', 'quality.missing', 'coverage.expected'],
    summary: {
      mergeRate: 'completed / Math.max(1, events)',
      durationSeconds: 'durationMs / 1000',
      completion: '1 - missing / Math.max(1, expected)',
      incidentRate: 'incidents / Math.max(1, frequency)',
    },
  },
  'sol-mobile-admin-frontend': {
    platform: 'web', feature: 'rollout-console',
    title: 'Bring phased mobile releases and health indicators into one console',
    problem: 'Operators had to reconcile a rollout percentage in one view with crash totals in another. Pausing a cohort left older figures on the release page.',
    check: 'Pause a pilot at ten percent and reopen the console. The cohort size must freeze while new crash reports continue to arrive.',
    streams: ['versions.installs', 'cohorts.enrolled', 'devices.supported', 'rollout.percent', 'sessions.active', 'crashes.affected', 'alerts.unread', 'pauses.durationMinutes'],
    summary: {
      exposure: 'Math.min(enrolled, Math.floor(supported * percent / 100))',
      crashRate: 'affected / Math.max(1, active)',
      paused: 'durationMinutes > 0',
    },
  },
  'sol-mobile-admin-backend': {
    platform: 'service', feature: 'campaign-dispatch',
    title: 'Coordinate scheduled campaigns across delivery windows and receipts',
    problem: 'When a campaign crossed midnight, receipts for the previous window could inflate the live audience count. Replaying the send queue compounded the error.',
    check: 'Close one delivery window and start another with the same audience. Replay the first receipt batch and verify the second window stays unchanged.',
    streams: ['audiences.recipients', 'templates.variants', 'windows.remainingMinutes', 'batches.queued', 'dispatch.sent', 'receipts.confirmed', 'suppression.skipped', 'reports.delivered'],
    summary: {
      eligible: 'Math.max(0, recipients - skipped)',
      remaining: 'Math.max(0, queued - sent)',
      receiptRate: 'confirmed / Math.max(1, sent)',
    },
  },
  'sol-mobile-frontend': {
    platform: 'web', feature: 'transfer-journey',
    title: 'Restore the transfer journey across app suspension and account changes',
    problem: 'Returning from the background recreated the transfer screen from cached form fields. The receipt and limit summary could refer to different drafts.',
    check: 'Background a draft during fee calculation. Choose another account on return and confirm that the original quote cannot populate the new summary.',
    streams: ['drafts.editCount', 'beneficiaries.recent', 'accounts.available', 'limits.remainingWon', 'quotes.feeWon', 'schedule.delayDays', 'summary.totalWon', 'receipts.pages', 'rates.rateBasisPoints'],
    summary: {
      transferWon: 'Math.max(0, totalWon - feeWon)',
      exceedsLimit: 'totalWon > remainingWon',
      scheduled: 'delayDays > 0',
    },
  },
  'sol-mobile-backend': {
    platform: 'service', feature: 'settlement-tracking',
    title: 'Reconcile scheduled transfers with settlement and reversal events',
    problem: 'A settlement retry could move a completed transfer back into processing. The customer timeline and the end-of-day reconciliation report disagreed.',
    check: 'Replay a settlement after a partial reversal. Verify that the reversal survives and the outstanding balance agrees with the ledger.',
    streams: ['instructions.scheduled', 'reservations.heldWon', 'clearing.pending', 'settlement.postedWon', 'reversals.returnedWon', 'balance.outstandingWon', 'receipts.issued', 'exceptions.openCases', 'research.pendingCases'],
    summary: {
      netPostedWon: 'postedWon - returnedWon',
      discrepancyWon: 'heldWon - (postedWon - returnedWon) - outstandingWon',
      needsInvestigation: 'openCases + pendingCases > 0',
    },
  },
  'sh-open-api': {
    readyForMerge: { author: 0, reviewers: [2, 4, 5], age: 5 * 1440 + 45 },
    platform: 'service', feature: 'partner-events',
    title: 'Roll out versioned event delivery and replay for partner integrations',
    problem: 'Partners resuming a subscription received overlapping delivery windows. Their last acknowledged page could be delivered again after a schema change.',
    check: 'Reconnect a partner from the last acknowledged cursor. Compare the replay with a continuous subscription across a schema upgrade.',
    streams: ['partners.connected', 'subscriptions.active', 'schemas.versionCount', 'deliveries.queued', 'callbacks.latencyMs', 'retries.remaining', 'receipts.acknowledged', 'replay.backlog', 'limits.quota', 'cursors.lastSequence'],
    summary: {
      queueDepth: 'queued + backlog',
      availableSlots: 'Math.max(0, quota - queued)',
      lastAcknowledged: 'lastSequence',
      canResume: 'active > 0 && remaining > 0',
    },
  },
  'mobile-web': {
    platform: 'web', feature: 'spending-insights',
    title: 'Rebuild spending insights with live budgets and reconciled card activity',
    problem: 'A pending card purchase and its final posting appeared as two expenses. Returning to the monthly view could also restore category totals from the previous account.',
    check: 'Post a pending purchase, apply a partial refund and switch months twice. The total must match the settled amount less the refund.',
    streams: ['purchases.pendingWon', 'postings.settledWon', 'refunds.returnedWon', 'categories.totalWon', 'budgets.remainingWon', 'trends.monthCount', 'merchants.visits', 'statements.entries', 'income.receivedWon', 'savings.reservedWon'],
    summary: {
      netSpentWon: 'settledWon - returnedWon',
      availableWon: 'receivedWon - reservedWon - (settledWon - returnedWon) - pendingWon',
      overBudget: 'pendingWon > remainingWon',
    },
  },
  'design-system': {
    platform: 'web', feature: 'component-catalog',
    title: 'Migrate the component catalog to live theme and accessibility previews',
    problem: 'Changing a theme refreshed swatches before component examples. The contrast report occasionally described a palette that was no longer on screen.',
    check: 'Switch between compact and high-contrast themes during a catalog refresh. Verify the displayed example and its contrast result belong to the same theme.',
    streams: ['palette.swatches', 'typography.fontSize', 'density.rowHeight', 'spacing.gutter', 'icons.glyphs', 'focus.ringWidth', 'contrast.passingPairs', 'examples.variants'],
    summary: {
      minimumRowHeight: 'fontSize + 2 * (ringWidth + gutter)',
      clipsFocus: 'rowHeight < fontSize + 2 * ringWidth',
      needsContrastReview: 'passingPairs < variants',
    },
  },
  'admin-console': {
    readyForMerge: { author: 0, reviewers: [5, 7, 8], age: 11 * 60 },
    platform: 'web', feature: 'incident-desk',
    title: 'Replace the incident inbox with a coordinated triage workspace',
    problem: 'During shift handover, a late acknowledgement sometimes reopened an incident already assigned to another desk. The new owner had to clear it twice.',
    check: 'Transfer a case during escalation, restore the earlier tab and verify the new owner retains the case and its response deadline.',
    streams: ['inbox.unassigned', 'severity.critical', 'owners.onDuty', 'escalations.pending', 'deadlines.minutesLeft', 'notes.replies', 'handover.transferred', 'resolution.closed'],
    summary: {
      unclaimed: 'Math.max(0, unassigned - transferred)',
      requiresHandover: 'onDuty === 0 && pending > 0',
      escalate: 'critical > 0 && minutesLeft <= 5',
    },
  },
  'notification-api': {
    platform: 'service', feature: 'message-routing',
    title: 'Move notification routing to a unified channel delivery history',
    problem: 'A delayed email receipt could overwrite the outcome of a push retry. Support could see only the last channel to respond.',
    check: 'Delay email delivery until a push retry finishes. Both receipts should remain visible with independent attempt numbers.',
    streams: ['preferences.channels', 'digest.items', 'push.attempts', 'email.delivered', 'sms.segments', 'fallback.queued', 'receipts.received', 'archive.messages', 'bounces.rejected'],
    summary: {
      confirmed: 'Math.max(0, received - rejected)',
      awaitingReceipt: 'Math.max(0, delivered - received)',
      needsFallback: 'rejected > 0 && channels > 1',
    },
  },
  'accounts-api': {
    platform: 'service', feature: 'account-overview',
    title: 'Assemble account summaries from independent balance and hold updates',
    problem: 'One slow account blocked the full overview. An older hold update could erase a newer balance when the request was retried.',
    check: 'Delay one account and release a hold on another. The second balance should update immediately and remain correct after the first response arrives.',
    streams: ['accounts.visible', 'balances.bookedWon', 'holds.reservedWon', 'deposits.maturityDays', 'cards.outstandingWon', 'loans.principalWon', 'interest.accruedWon', 'totals.availableWon', 'cash.pendingWon'],
    summary: {
      spendableWon: 'bookedWon - reservedWon - pendingWon',
      totalDebtWon: 'principalWon + outstandingWon',
      projectedWon: 'bookedWon + accruedWon',
    },
  },
  'mobile-ios': {
    readyForMerge: { author: 0, reviewers: [8, 1, 2], age: 2 * 1440 + 180 },
    platform: 'ios', feature: 'wallet-timeline',
    title: 'Restore wallet timelines across SwiftUI scenes and offline sessions',
    problem: 'Opening a second scene could reset the wallet timeline when the first scene resumed. Cached rows appeared twice after a reconnect.',
    check: 'Open two scenes, suspend the first, then reconnect in reverse order. Each scene should retain its selected wallet and scroll position.',
    streams: ['wallets.linked', 'passes.active', 'cards.available', 'rewards.points', 'vouchers.expiring', 'purchases.totalWon', 'timeline.entries', 'sync.remaining'],
    summary: {
      syncComplete: 'remaining === 0',
      walletItems: 'active + available',
      needsReminder: 'expiring > 0',
    },
  },
  'mobile-android': {
    platform: 'android', feature: 'payment-history',
    title: 'Reconstruct payment history after process death and offline replay',
    problem: 'Restoring an Android activity repeated the last loaded page and lost the selected payment. The detail screen could briefly show a stale refund.',
    check: 'Stop the process with a refund selected, restore offline and reconnect. The selected record must survive while later pages append once.',
    streams: ['payments.completedWon', 'filters.enabled', 'pages.loaded', 'refunds.refundedWon', 'installments.months', 'receipts.available', 'bookmarks.saved', 'refresh.pending'],
    summary: {
      netPaidWon: 'Math.max(0, completedWon - refundedWon)',
      refreshing: 'pending > 0',
      showBookmarks: 'saved > 0',
    },
  },
  'data-dashboard': {
    platform: 'data', feature: 'service-health',
    title: 'Rebuild regional service health reports with late-arrival corrections',
    problem: 'Regional tiles were rebuilt independently from the service report. A late sample could change a percentile while the export still showed the previous interval.',
    check: 'Replay a delayed region after publishing the hour. Compare the chart, drill-down and export for that interval and verify the next hour is untouched.',
    streams: ['regions.reporting', 'traffic.requests', 'latency.p95Ms', 'errors.failed', 'uptime.availableMinutes', 'capacity.utilization', 'incidents.active', 'exports.rows', 'limits.targetMs', 'windows.totalMinutes', 'alerts.unresolved'],
    summary: {
      availability: 'availableMinutes / Math.max(1, totalMinutes)',
      errorRatio: 'failed / Math.max(1, requests)',
      latencyBreach: 'p95Ms > targetMs',
      incidentCount: 'active + unresolved',
    },
  },
};

export function largeReview(repo: { id: number; name: string }): ReviewStory {
  const { platform, feature, title, problem, check, streams, summary, readyForMerge } = releases[repo.name];
  const author = readyForMerge?.author ?? repo.id % members.length;
  const reviewers = readyForMerge?.reviewers ?? [1, 3, 4].map(offset => (author + offset) % members.length);
  const changes = releaseChanges(feature, platform, streams, summary);
  const subjects = [...new Set(changes.map(change => change[1]))];
  const [first, second] = streams;
  const primary = Object.keys(summary)[0];
  const running = !readyForMerge && repo.id % 4 === 0;
  const description = [
    '## ' + feature.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ') + ' · Release notes',
    problem,
    '### What changed',
    'The new summary reads **' + streams.length + ' streams**. This release spans **' + changes.length + ' files** in **' + subjects.length + ' commits**.',
    ['| Output | Rule |', '| --- | --- |', ...Object.entries(summary).map(([key, value]) => '| `' + key + '` | `' + value.replaceAll('|', '\\|') + '` |')].join('\n'),
    'Each update now carries the workspace, stream, record ID and revision. The registry publishes a new value only when its revision advances. Replaying the same page leaves the original object in place.',
    '> **Review first** — Start with `src/' + feature + '/summary.ts`, then compare the decoder and replay cases for `' + first + '` and `' + second + '`.',
    '### Migration coverage',
    [
      '| Stream | Value to reconcile | Initial | After revision 3 | After late revision 2 |',
      '| --- | --- | ---: | ---: | ---: |',
      ...streams.map((stream, i) => {
        const [name, field] = stream.split('.');
        const value = (i + 1) * 7;
        return '| ' + name + ' | `' + field + '` | ' + value + ' | **' + (value + 4) + '** | ' + (value + 4) + ' |';
      }),
    ].join('\n'),
    '### Reproduce the original failure',
    check,
    '1. Apply revisions **1 → 3 → 2 → 3** to the same record. The last two frames must not publish a change.\n2. Open the same record ID in a second workspace. Its revision starts independently.\n3. Send revision **4** with an explicit zero. The previous value must clear.',
    '### Verification and rollout',
    '- [x] Validate all contracts against the recorded frames.\n- [x] Reject empty identifiers, fractions and negative counters.\n- [x] Confirm that an old frame cannot restore a cleared value.\n- [' + (running ? ' ' : 'x') + '] Compare the end-to-end replay with a clean import.',
    'Start in comparison mode. Increase exposure from **1% → 5% → 25% → 100%** only after a clean 30-minute window. On the first mismatch, return reads to the legacy path and retain the snapshots for investigation.',
  ].join('\n\n');
  return {
    id: repo.id * 100 + 99, projectId: repo.id, title, description, branch: 'feature/' + feature,
    state: 'O', author, reviewers, approved: readyForMerge ? reviewers.length : running ? 1 : 2,
    age: readyForMerge?.age ?? 1860 + repo.id % 300,
    updated: 2 + repo.id % 21, pipeline: running ? 'running' : 'success',
    previousRun: { status: 'failed', log: 'Replay failed: ' + first + ' reverted after a late revision.' },
    testLog: streams.map(stream => 'PASS ' + stream + ' · decode and replay').join('\n')
      + '\n' + (running ? 'RUN' : 'PASS') + ' ' + feature + ' end-to-end comparison',
    scan: !readyForMerge && repo.id % 3 === 0 ? { medium: 1, low: 2, veryLow: 3 } : 'clear',
    changes, subjects,
    question: 'Can we show a temporary zero for ' + primary + ' while ' + first + ' is loading?',
    reply: 'That would make an incomplete snapshot look final. The summary stays pending until every source is present. An explicit zero still counts as a value.',
    feedback: {
      file: changes.length - 1,
      text: 'Keeping the current reference for equal revisions also prevents a second notification on reconnect. Please keep that assertion in the replay suite.',
    },
    ai: {
      summary: ['Move ' + feature + ' to per-record revisions.', 'Validate all ' + streams.length + ' streams before publishing changes.', 'Compare late and duplicate frames with a clean replay.'],
      review: '**Ordering** · The reducer rejects an older revision even when its numeric value is higher. This matters for ' + first + ' after a reset.\n\n**Release check** · ' + check,
    },
    note: (running ? 'The final replay is still running. ' : 'I repeated the pilot scenario with the corrected decoder. ') + check,
  };
}
