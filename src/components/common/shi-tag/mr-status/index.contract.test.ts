import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrStatusTagSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/mr-status/index.tsx'),
  'utf8',
);

const mrStateCellSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-state-cell/index.tsx'),
  'utf8',
);

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const branchesScreenSource = readFileSync(
  join(process.cwd(), 'src/components/branches/branches-screen/index.tsx'),
  'utf8',
);

test('MergeRequestStatusTag composes CommonStatusTag with config-backed icon metadata', () => {
  assert.match(
    mrStatusTagSource,
    /import\s+\{\s*AppIcon\s*\}\s+from\s+'@\/components\/common\/icons';/,
  );
  assert.match(
    mrStatusTagSource,
    /import\s+CommonStatusTag\s+from\s+'@\/components\/common\/shi-tag\/status';/,
  );
  assert.match(
    mrStatusTagSource,
    /import\s+\{\s*mrStatusConfig\s*\}\s+from\s+'@\/lib\/constants\/mr-status';/,
  );
  assert.match(mrStatusTagSource, /const config = mrStatusConfig\[status\];/);
  assert.match(mrStatusTagSource, /<AppIcon[\s\S]*name=\{config\.iconName\}/);
  assert.match(mrStatusTagSource, /tone=\{mrStatusToTone\(status\)\}/);
  assert.match(mrStatusTagSource, /t\(config\.i18nKey\)/);
});

test('MergeRequestStatusTag exposes and forwards bordered state to CommonStatusTag', () => {
  assert.match(mrStatusTagSource, /bordered\?: boolean;/);
  assert.match(mrStatusTagSource, /bordered\s*=\s*true,/);
  assert.doesNotMatch(mrStatusTagSource, /variant\?: 'default' \| 'figma';/);
  assert.doesNotMatch(mrStatusTagSource, /variant\s*=\s*'default',/);
  assert.doesNotMatch(mrStatusTagSource, /variant === 'figma'/);
  assert.doesNotMatch(mrStatusTagSource, /figmaPaletteByStatus/);
});

test('MR state rendering sites delegate to the shared MergeRequestStatusTag', () => {
  assert.match(
    mrStateCellSource,
    /import\s+MergeRequestStatusTag\s+from\s+'@\/components\/common\/shi-tag\/mr-status';/,
  );
  assert.match(mrStateCellSource, /return <MergeRequestStatusTag status=\{state\} \/>;/);

  assert.match(
    mrDetailScreenSource,
    /import\s+MergeRequestStatusTag\s+from\s+'@\/components\/common\/shi-tag\/mr-status';/,
  );
  assert.match(
    mrDetailScreenSource,
    /<MergeRequestStatusTag status=\{normalizedStatus\} bordered=\{false\} \/>/,
  );
});

test('Branches screen uses MergeRequestStatusTag for MR action status output', () => {
  assert.match(
    branchesScreenSource,
    /import\s+MergeRequestStatusTag\s+from\s+'@\/components\/common\/shi-tag\/mr-status';/,
  );
  assert.match(
    branchesScreenSource,
    /<MergeRequestStatusTag status=\{record\.mrStatus\} bordered=\{false\} \/>/,
  );
});
