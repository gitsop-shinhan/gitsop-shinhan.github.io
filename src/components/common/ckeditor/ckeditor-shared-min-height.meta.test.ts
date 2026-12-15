import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const readSource = (relativePath: string) =>
  readFileSync(join(process.cwd(), relativePath), 'utf8');

test('markdown editor callsites rely on the shared base minHeight instead of per-screen overrides', () => {
  const milestoneFormSource = readSource(
    'src/components/projects/project-milestone-form-screen/index.tsx',
  );
  const milestoneTicketFormSource = readSource(
    'src/components/projects/project-milestone-ticket-form-screen/index.tsx',
  );
  const taskCreateSource = readSource(
    'src/components/projects/project-task-create-screen/index.tsx',
  );
  const mrCreateSource = readSource(
    'src/components/merge-requests/mr-create-screen/index.tsx',
  );
  const overviewTabSource = readSource(
    'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx',
  );
  const reviewThreadListSource = readSource(
    'src/components/common/reviews/review-thread-list/index.tsx',
  );
  const changesCommentThreadSource = readSource(
    'src/components/merge-requests/mr-detail-screen/tabs/changes-comment-thread.tsx',
  );
  const changesTabSource = readSource(
    'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.tsx',
  );

  assert.doesNotMatch(milestoneFormSource, /<MarkdownEditor[\s\S]*minHeight=\{/);
  assert.doesNotMatch(milestoneTicketFormSource, /<MarkdownEditor[\s\S]*minHeight=\{/);
  assert.doesNotMatch(taskCreateSource, /<MarkdownEditor[\s\S]*minHeight=\{/);
  assert.doesNotMatch(mrCreateSource, /<MarkdownEditor[\s\S]*minHeight=\{/);
  assert.doesNotMatch(overviewTabSource, /<MarkdownEditor[\s\S]*minHeight=\{/);
  assert.doesNotMatch(reviewThreadListSource, /<MarkdownEditor[\s\S]*minHeight=\{/);
  assert.doesNotMatch(changesCommentThreadSource, /minHeight=\{composer\.minHeight\}/);
  assert.doesNotMatch(changesCommentThreadSource, /minHeight:\s*number;/);
  assert.doesNotMatch(changesTabSource, /minHeight:\s*\d+,/);
});
