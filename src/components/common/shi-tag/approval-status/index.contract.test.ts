import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const approvalStatusSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/approval-status/index.tsx'),
  'utf8',
);

const approvalStatusCss = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/approval-status/index.module.css'),
  'utf8',
);

test('approval status tag applies dedicated classes for requested approval states', () => {
  assert.match(
    approvalStatusSource,
    /import\s+styles\s+from\s+'\.\/index\.module\.css';/,
  );
  assert.match(
    approvalStatusSource,
    /const approvalStatusClassNameMap: Partial<Record<ApprovalStatus, string>> = \{/,
  );
  assert.match(approvalStatusSource, /approved:\s*styles\.approved,/);
  assert.match(approvalStatusSource, /pending:\s*styles\.pending,/);
  assert.match(approvalStatusSource, /changes_requested:\s*styles\.changesRequested,/);
  assert.match(approvalStatusSource, /const statusClassName = approvalStatusClassNameMap\[status\];/);
  assert.match(approvalStatusSource, /<CommonStatusTag[\s\S]*className=\{statusClassName\}/);
});

test('approval status tag maps requested states to the specified palette tokens', () => {
  const approvedBlock = approvalStatusCss.match(/\.approved\s*\{[\s\S]*?\}/)?.[0] ?? '';
  assert.match(approvedBlock, /background-color:\s*var\(--ant-green-2\)\s*!important;/);
  assert.match(approvedBlock, /border-color:\s*var\(--ant-green-5\)\s*!important;/);
  assert.match(approvedBlock, /color:\s*var\(--ant-green-8\)\s*!important;/);

  const pendingBlock = approvalStatusCss.match(/\.pending\s*\{[\s\S]*?\}/)?.[0] ?? '';
  assert.match(pendingBlock, /background-color:\s*var\(--ant-gold-2\)\s*!important;/);
  assert.match(pendingBlock, /border-color:\s*var\(--ant-gold-5\)\s*!important;/);
  assert.match(pendingBlock, /color:\s*var\(--ant-gold-8\)\s*!important;/);

  const changesRequestedBlock = approvalStatusCss.match(/\.changesRequested\s*\{[\s\S]*?\}/)?.[0] ?? '';
  assert.match(changesRequestedBlock, /background-color:\s*var\(--ant-red-2\)\s*!important;/);
  assert.match(changesRequestedBlock, /border-color:\s*var\(--ant-red-4\)\s*!important;/);
  assert.match(changesRequestedBlock, /color:\s*var\(--ant-red-8\)\s*!important;/);
});
