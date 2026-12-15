import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-create-screen/index.tsx',
  ),
  'utf8',
);

const mrDetailScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/index.tsx',
  ),
  'utf8',
);

const unsavedChangesGuardSource = readFileSync(
  join(
    process.cwd(),
    'src/lib/hooks/use-unsaved-changes-guard.ts',
  ),
  'utf8',
);

test('uses the shared unsaved changes guard on the MR create screen', () => {
  assert.match(mrCreateScreenSource, /useUnsavedChangesGuard\(/);
  assert.match(mrCreateScreenSource, /stateKey:\s*'mrCreateUnsavedGuard'/);
  assert.match(mrCreateScreenSource, /mode:\s*'historyBack'/);
});

test('uses the same leave confirm modal for MR create exits', () => {
  assert.doesNotMatch(mrCreateScreenSource, /window\.confirm\(/);
  assert.match(mrCreateScreenSource, /leaveConfirmActionRef\.current = onConfirm;/);
  assert.match(mrCreateScreenSource, /setIsLeaveConfirmOpen\(true\);/);
  assert.match(mrCreateScreenSource, /<BasicModal/);
});

test('uses the shared unsaved changes guard while editing MR details', () => {
  assert.match(mrDetailScreenSource, /useUnsavedChangesGuard\(/);
  assert.match(mrDetailScreenSource, /stateKey:\s*'mrDetailEditUnsavedGuard'/);
  assert.match(mrDetailScreenSource, /mode:\s*'historyBack'/);
});

test('shared MR guard covers refresh, browser back, and SPA route transitions', () => {
  assert.match(mrCreateScreenSource, /useUnsavedChangesGuard\(/);
  assert.match(mrDetailScreenSource, /useUnsavedChangesGuard\(/);
  assert.match(unsavedChangesGuardSource, /allowNavigationRef/);
  assert.match(unsavedChangesGuardSource, /window\.addEventListener\('beforeunload', handleBeforeUnload\)/);
  assert.match(unsavedChangesGuardSource, /window\.history\.pushState = function patchedPushState/);
  assert.match(unsavedChangesGuardSource, /window\.history\.replaceState = function patchedReplaceState/);
  assert.match(unsavedChangesGuardSource, /window\.addEventListener\('popstate', handlePopState, true\)/);
});

test('uses the same leave confirm modal while editing MR details', () => {
  assert.doesNotMatch(mrDetailScreenSource, /window\.confirm\(/);
  assert.match(mrDetailScreenSource, /leaveConfirmActionRef\.current = onConfirm;/);
  assert.match(mrDetailScreenSource, /setIsLeaveConfirmOpen\(true\);/);
  assert.match(mrDetailScreenSource, /계속 수정/);
});

test('MR detail edit cancel uses the same unsaved-changes confirm rule as MR create', () => {
  assert.match(
    mrDetailScreenSource,
    /const handleCancelEdit = \(\) => \{[\s\S]*?if \(isEditDirty\) \{[\s\S]*?openLeaveConfirm\(\(\) => \{[\s\S]*?setIsEditing\(false\);/,
  );
});

test('MR detail exits edit mode before refreshing after a successful save', () => {
  assert.match(
    mrDetailScreenSource,
    /await actions\.onUpdateMergeRequest\(\{[\s\S]*?\}\);[\s\S]*?setIsEditing\(false\);[\s\S]*?await refreshDetailAfterMutation\(\);/,
  );
});
