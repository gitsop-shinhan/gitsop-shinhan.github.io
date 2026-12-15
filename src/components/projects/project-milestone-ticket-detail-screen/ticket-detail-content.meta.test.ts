import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const ticketDetailContentSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-ticket-detail-screen/TicketDetailContent.tsx'),
  'utf8',
);

const ticketDetailStylesSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css'),
  'utf8',
);

test('ticket detail description renders through MarkdownViewer', () => {
  assert.match(
    ticketDetailContentSource,
    /<MarkdownViewer[\s\S]*content=\{panel\.description\}/,
  );
  assert.doesNotMatch(
    ticketDetailContentSource,
    /<p className=\{styles\.ticketDetailDescription\}>\{panel\.description\}<\/p>/,
  );
});

test('ticket detail priority uses ShiTagBasicStatus with priority tone mapping', () => {
  assert.match(
    ticketDetailContentSource,
    /import\s+ShiTagBasicStatus,\s*\{\s*type\s+ShiTagBasicStatusTone\s*\}\s+from\s+'@\/components\/common\/shi-tag\/basic-status';/,
  );
  assert.match(
    ticketDetailContentSource,
    /<ShiTagBasicStatus[\s\S]*tone=\{getPriorityTone\(panel\.priorityTone\)\}[\s\S]*value=\{panel\.priorityLabel\}/,
  );
  assert.doesNotMatch(
    ticketDetailContentSource,
    /<CommonStatusTag[\s\S]*tone=\{getPriorityTone\(panel\.priorityTone\)\}[\s\S]*label=\{panel\.priorityLabel\}/,
  );
});

test('ticket detail linked MR tag opts out of sidebar stretch layout', () => {
  assert.match(
    ticketDetailContentSource,
    /<ShiTagLabel[\s\S]*type='mr'[\s\S]*value=\{panel\.linkedMergeRequestId\}[\s\S]*onClick=\{onOpenMergeRequest[\s\S]*className=\{styles\.ticketDetailLinkedMrTag\}/,
  );
  assert.match(
    ticketDetailStylesSource,
    /\.ticketDetailLinkedMrTag\s*\{[\s\S]*align-self:\s*flex-start;/,
  );
});

test('ticket detail activity composer stays visible even when there are no existing threads', () => {
  assert.match(
    ticketDetailContentSource,
    /const activityThreads = panel\.activityThreads \?\? \[];/,
  );
  assert.match(
    ticketDetailContentSource,
    /activityThreads\.length > 0 \|\| showSharedComposer/,
  );
  assert.match(
    ticketDetailContentSource,
    /threads=\{activityThreads\}/,
  );
});
