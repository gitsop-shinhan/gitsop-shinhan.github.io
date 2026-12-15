import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/shi-card/my-mr/index.tsx'),
  'utf8',
);

const styles = readFileSync(
  join(process.cwd(), 'src/components/common/shi-card/my-mr/index.module.css'),
  'utf8',
);

test('shi my mr card uses requested palette mapping and hides approvalNeeded progress', () => {
  assert.match(source, /token\.green8 \?\? token\.colorSuccessText/);
  assert.match(source, /token\.gold8 \?\? token\.colorWarningText/);
  assert.match(source, /token\.red8 \?\? token\.colorErrorText/);

  assert.match(styles, /\.statusMergeable\s*\{[\s\S]*--shi-my-mr-success/);
  assert.match(styles, /\.statusPendingApproval\s*\{[\s\S]*--shi-my-mr-error/);
  assert.match(styles, /\.statusApprovalNeeded\s*\{[\s\S]*--shi-my-mr-warning/);
  assert.match(styles, /\.statusRejected\s*\{[\s\S]*--shi-my-mr-error/);
  assert.match(styles, /\.progressPendingApproval\s*\{[\s\S]*--shi-my-mr-error/);
  assert.match(styles, /\.progressApprovalNeeded\s*\{[\s\S]*--shi-my-mr-warning/);
  assert.match(
    source,
    /case 'pendingApproval':\s*return true;[\s\S]*case 'approvalNeeded':[\s\S]*return false;/,
  );
});

test('shi my mr card overrides branch pair arrow size to 14px for list cards', () => {
  assert.match(
    source,
    /<ShiTag_Labels[\s\S]*className=\{styles\.branchPair\}[\s\S]*sourceBranch=\{data\.sourceBranch\}[\s\S]*targetBranch=\{data\.targetBranch\}/,
  );
  assert.match(
    styles,
    /\.branchPair\s*\{[\s\S]*--shi-tag-pair-arrow-size:\s*14px;/,
  );
});
