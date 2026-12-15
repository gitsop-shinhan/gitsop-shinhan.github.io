import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const markdownViewerSource = readFileSync(
  join(process.cwd(), 'src/components/common/markdown-viewer/index.tsx'),
  'utf8',
);

const reviewThreadSource = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/index.tsx'),
  'utf8',
);

const overviewTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx'),
  'utf8',
);

const changesCommentThreadSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/changes-comment-thread.tsx'),
  'utf8',
);

const schemaSource = readFileSync(
  join(process.cwd(), 'src/lib/markdown/gitlab-html-schema.ts'),
  'utf8',
);

test('markdown rendering uses rehypeRaw with the shared GitLab-style sanitize schema', () => {
  assert.match(markdownViewerSource, /import rehypeRaw from 'rehype-raw';/);
  assert.match(markdownViewerSource, /import \{ gitlabHtmlSanitizeSchema \} from '@\/lib\/markdown\/gitlab-html-schema';/);
  assert.match(markdownViewerSource, /rehypePlugins=\{\[rehypeRaw,\s*\[rehypeSanitize,\s*gitlabHtmlSanitizeSchema\]\]\}/);
});

test('activity and MR comment markdown renderers also use the shared GitLab-style sanitize schema', () => {
  assert.match(reviewThreadSource, /import rehypeRaw from 'rehype-raw';/);
  assert.match(reviewThreadSource, /gitlabHtmlSanitizeSchema/);
  assert.match(reviewThreadSource, /rehypePlugins=\{\[rehypeRaw,\s*\[rehypeSanitize,\s*gitlabHtmlSanitizeSchema\]\]\}/);

  assert.match(overviewTabSource, /import rehypeRaw from 'rehype-raw';/);
  assert.match(overviewTabSource, /gitlabHtmlSanitizeSchema/);
  assert.match(overviewTabSource, /rehypePlugins=\{\[rehypeRaw,\s*\[rehypeSanitize,\s*gitlabHtmlSanitizeSchema\]\]\}/);

  assert.match(changesCommentThreadSource, /import rehypeRaw from 'rehype-raw';/);
  assert.match(changesCommentThreadSource, /gitlabHtmlSanitizeSchema/);
  assert.match(changesCommentThreadSource, /rehypePlugins=\{\[rehypeRaw,\s*\[rehypeSanitize,\s*gitlabHtmlSanitizeSchema\]\]\}/);
});

test('shared sanitize schema allows the GitLab-style HTML tags we need', () => {
  assert.match(schemaSource, /'details'/);
  assert.match(schemaSource, /'summary'/);
  assert.match(schemaSource, /'table'/);
  assert.match(schemaSource, /'thead'/);
  assert.match(schemaSource, /'tbody'/);
  assert.match(schemaSource, /'tr'/);
  assert.match(schemaSource, /'td'/);
  assert.match(schemaSource, /'th'/);
  assert.match(schemaSource, /'abbr'/);
  assert.match(schemaSource, /'span'/);
  assert.match(schemaSource, /clobberPrefix:\s*'md-'/);
});
