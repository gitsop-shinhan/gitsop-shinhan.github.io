import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

test('MR create requires at least 2 title characters before submission', () => {
  assert.match(
    mrCreateScreenSource,
    /const titleMinLength = resolvedData\.titleMinLength \?\? 2;/,
  );
  assert.match(
    mrCreateScreenSource,
    /if \(titleCore\.length < titleMinLength\) \{[\s\S]*MR 제목을 \$\{titleMinLength\}자 이상 입력해 주세요\./,
  );
  assert.match(
    mrCreateScreenSource,
    /const hasTitleLengthIssue = titleCore\.length > 0[\s\S]*titleCore\.length < titleMinLength \|\| titleCore\.length > titleMaxLength/,
  );
});

test('MR create prevents title input beyond 50 characters', () => {
  assert.match(
    mrCreateScreenSource,
    /const constrainMrCreateTitle = \(value: string, maxLength: number\) => \{/,
  );
  assert.match(
    mrCreateScreenSource,
    /stripDraftPrefix\(value\)\.slice\(0, maxLength\)/,
  );
  assert.match(
    mrCreateScreenSource,
    /setTitle\(constrainMrCreateTitle\(nextTitle, titleMaxLength\)\);/,
  );
  assert.match(
    mrCreateScreenSource,
    /<Input[\s\S]*maxLength=\{titleMaxLength\}/,
  );
});
