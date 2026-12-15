import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const indexSource = readFileSync(
  join(
    process.cwd(),
    'src/components/common/markdown-editor/index.tsx',
  ),
  'utf8',
);

const clientSource = readFileSync(
  join(
    process.cwd(),
    'src/components/common/markdown-editor/markdown-editor-client.tsx',
  ),
  'utf8',
);

const baseSource = readFileSync(
  join(
    process.cwd(),
    'src/components/common/ckeditor/base-ckeditor.tsx',
  ),
  'utf8',
);

test('markdown editor no longer exposes the temporary editor type switch', () => {
  assert.doesNotMatch(indexSource, /export type MarkdownEditorType =/);
  assert.doesNotMatch(indexSource, /editorType\?:/);
});

test('markdown editor uses the shared base, which is fixed to the classic editor variant', () => {
  assert.doesNotMatch(clientSource, /editorType = 'classic'/);
  assert.doesNotMatch(clientSource, /return InlineEditor;/);
  assert.doesNotMatch(clientSource, /return BalloonEditor;/);
  assert.doesNotMatch(clientSource, /return DecoupledEditor;/);
  assert.match(clientSource, /<BaseCkeditor/);
  assert.match(baseSource, /editor=\{ClassicEditor\}/);
});
