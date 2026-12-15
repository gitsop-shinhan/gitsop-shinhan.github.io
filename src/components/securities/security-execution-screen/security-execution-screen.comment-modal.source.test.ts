import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/securities/security-execution-screen/security-execution-screen.tsx'),
  'utf8',
);

test('security execution screen always renders the comment action in list mode', () => {
  assert.match(screenSource, /const isReadonlyCommentAction = data\.summary\.approveCheck === true;/);
  assert.match(
    screenSource,
    /const commentActionLabel = isReadonlyCommentAction \? t\('commentModal\.readonlyTitle'\) : t\('commentAction'\);/,
  );
  assert.match(
    screenSource,
    /\{!isDetailMode \? \(\s*<div className=\{styles\.titleActions\}>[\s\S]*\{commentActionLabel\}/s,
  );
  assert.doesNotMatch(screenSource, /canShowSecurityCommentAction/);
});

test('security execution comment submit button uses trim-based disabled state', () => {
  assert.match(screenSource, /const isCommentSubmitDisabled = !commentDraft\.trim\(\);/);
  assert.match(screenSource, /disabled=\{isCommentSubmitDisabled\}/);
});

test('security execution comment toast always uses create success message', () => {
  assert.match(
    screenSource,
    /messageApi\.success\(t\('commentModal\.createSuccess'\)\);/,
  );
  assert.doesNotMatch(screenSource, /commentModal\.updateSuccess/);
});

test('security execution comment submit button label always uses create text', () => {
  assert.match(
    screenSource,
    /\{t\('commentModal\.create'\)\}/,
  );
  assert.doesNotMatch(screenSource, /commentModal\.update/);
});
