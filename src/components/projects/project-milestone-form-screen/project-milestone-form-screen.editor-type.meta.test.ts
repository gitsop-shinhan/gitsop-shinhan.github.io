import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-form-screen/index.tsx',
  ),
  'utf8',
);

test('milestone form removes the temporary editor type selector and renders only the markdown editor', () => {
  assert.doesNotMatch(tsx, /selectedEditorType/);
  assert.doesNotMatch(tsx, /editorTypeOptions/);
  assert.doesNotMatch(tsx, /editorType\./);
  assert.doesNotMatch(tsx, /editorType=\{/);
  assert.match(tsx, /<MarkdownEditor[\s\S]*className=\{styles\.markdownEditor\}/);
});
