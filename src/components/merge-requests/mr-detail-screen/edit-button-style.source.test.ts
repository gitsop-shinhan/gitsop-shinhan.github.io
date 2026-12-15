import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const mrDetailScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/mr-detail-screen.module.css'),
  'utf8',
);

test('edit button does not keep local button styling overrides', () => {
  assert.match(
    mrDetailScreenSource,
    /<Button[\s\S]*onClick=\{handleStartEdit\}[\s\S]*\{t\('detail\.editDescription'\)\}/,
  );
  assert.doesNotMatch(
    mrDetailScreenSource,
    /className=\{styles\.headerActionButton\}/,
  );
  assert.match(
    mrDetailScreenCssSource,
    /\.headerActionButtonNeutral:not\(:disabled\):not\(\.ant-btn-disabled\)/,
  );
  assert.doesNotMatch(
    mrDetailScreenCssSource,
    /\.headerActionButton\s*\{/,
  );
});
