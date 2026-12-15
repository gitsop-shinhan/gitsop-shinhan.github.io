import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tableMrSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/table-mr/index.tsx'),
  'utf8',
);

const tableMrCssSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/table-mr/index.module.css'),
  'utf8',
);

test('TableMR renders search keyword matches with the brand primary text color token', () => {
  assert.match(tableMrSource, /const normalizedKeyword = keyword\?\.trim\(\);/);
  assert.match(tableMrSource, /const loweredKeyword = normalizedKeyword\.toLowerCase\(\);/);
  assert.match(tableMrSource, /new RegExp\(`\(\$\{escapeRegExp\(normalizedKeyword\)\}\)`\s*,\s*'gi'\)/);
  assert.match(tableMrSource, /segment\.toLowerCase\(\) === loweredKeyword/);
  assert.match(tableMrSource, /renderHighlightedText\(record\.title,\s*titleHighlightKeyword\)/);
  assert.match(tableMrSource, /<mark key=\{\`\$\{segment\}-\$\{index\}\`\} className=\{styles\.cellTitleHighlight\}>\{segment\}<\/mark>/);
  assert.match(tableMrCssSource, /\.cellTitleHighlight\s*\{[\s\S]*color:\s*var\(--ant-color-primary-text,\s*#5f8dff\);/);
  assert.match(tableMrCssSource, /\.cellTitleHighlight\s*\{[\s\S]*background:\s*transparent;/);
});
