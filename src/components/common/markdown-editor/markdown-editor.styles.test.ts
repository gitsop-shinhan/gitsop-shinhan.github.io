import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const baseCss = readFileSync(
  join(
    process.cwd(),
    'src/components/common/ckeditor/base-ckeditor.module.css',
  ),
  'utf8',
);

const changesCss = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.module.css',
  ),
  'utf8',
);

test('comment editor wrapper does not add a second border around the editor', () => {
  const panelBlock = changesCss.match(/\.fileCommentPanel\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(panelBlock, /border:\s*1px solid/);
});

test('markdown editor root owns the single outer border chrome', () => {
  assert.match(
    baseCss,
    /\.editor :global\(\.ck\.ck-editor\)\s*\{[^}]*position:\s*relative;[^}]*}/,
  );
  assert.match(
    baseCss,
    /\.editor :global\(\.ck\.ck-editor\)::after\s*\{[^}]*border:\s*1px solid[^}]*}/,
  );
  assert.match(
    baseCss,
    /\.editor :global\(\.ck\.ck-toolbar\)\s*\{[^}]*border:\s*0;[^}]*}/,
  );
  assert.match(
    baseCss,
    /\.editor :global\(\.ck\.ck-toolbar\)\s*\{[^}]*border-top-left-radius:\s*0;[^}]*border-top-right-radius:\s*0;[^}]*}/,
  );
  assert.match(
    baseCss,
    /\.editor :global\(\.ck\.ck-editor__main > \.ck-editor__editable\)\s*\{[^}]*border:\s*0;[^}]*}/,
  );
});

test('focused markdown editor does not add an extra outline accent', () => {
  assert.doesNotMatch(
    baseCss,
    /\.editor:focus-within :global\(\.ck\.ck-editor\)::after\s*\{[^}]*border-color:[^}]*}/,
  );
  assert.match(
    baseCss,
    /\.editor :global\(\.ck\.ck-editor__main > \.ck-editor__editable\.ck-focused\)\s*\{[^}]*border:\s*0;[^}]*box-shadow:\s*none;[^}]*}/,
  );
});
