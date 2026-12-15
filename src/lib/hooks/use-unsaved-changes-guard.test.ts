import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/lib/hooks/use-unsaved-changes-guard.ts',
  ),
  'utf8',
);

test('intercepts history push navigation when unsaved changes exist', () => {
  assert.match(source, /const hasUnsavedChangesRef = useRef\(hasUnsavedChanges\);/);
  assert.match(source, /const openLeaveConfirmRef = useRef\(openLeaveConfirm\);/);
  assert.match(source, /const popStateRef = useRef\(popState\);/);
  assert.match(source, /const originalPushState = window\.history\.pushState;/);
  assert.match(source, /window\.history\.pushState = function patchedPushState/);
  assert.match(source, /openLeaveConfirmOnce\(\(\) => \{\s*navigateToHref\(allowNavigationRef, nextUrl\);/);
});

test('intercepts history replace navigation when unsaved changes exist', () => {
  assert.match(source, /const originalReplaceState = window\.history\.replaceState;/);
  assert.match(source, /window\.history\.replaceState = function patchedReplaceState/);
});

test('arms the history-back guard only when unsaved changes exist', () => {
  assert.match(source, /const hasCurrentGuardState = \(\) => \{/);
  assert.match(
    source,
    /if \(hasUnsavedChangesRef\.current\(\) && !hasCurrentGuardState\(\)\) \{\s*const currentState = window\.history\.state as Record<string, unknown> \| null;\s*window\.history\.pushState/,
  );
  assert.match(
    source,
    /window\.history\.replaceState = function patchedReplaceState[\s\S]*?return originalReplaceState\.call\(this, data, unused, url\);\s*\n\s*\};\n\n\s*const handlePopState/,
  );
});

test('restores the guarded URL before showing a back-navigation confirm', () => {
  assert.match(source, /const currentUrlRef = useRef\(''\);/);
  assert.match(source, /currentUrlRef\.current = window\.location\.href;/);
  assert.match(source, /pushGuardState\(currentUrlRef\.current\);/);
  assert.match(source, /reason:\s*'historyBack'/);
  assert.match(source, /handlePopState = \(event: PopStateEvent\) => \{/);
  assert.match(source, /event\.stopImmediatePropagation\?\.\(\);/);
  assert.match(source, /window\.addEventListener\('popstate', handlePopState, true\)/);
  assert.match(source, /window\.setTimeout\(\(\) => \{/);
});

test('intercepts explicit non-anchor navigation triggers instead of every interactive element', () => {
  assert.match(source, /UNSAVED_CHANGES_NAVIGATION_SELECTOR/);
  assert.match(source, /target\?\.closest\(UNSAVED_CHANGES_NAVIGATION_SELECTOR\)/);
  assert.doesNotMatch(source, /closest\('button, \[role="button"\], \[role="tab"\], \[role="menuitem"\], \.ant-tabs-tab, \.ant-menu-item'\)/);
  assert.match(source, /dispatchEvent\(new MouseEvent\('click'/);
});

test('does not intercept clicks inside modal portals', () => {
  assert.match(source, /target\?\.closest\('\.ant-modal-root, \.ant-modal-mask, \.ant-modal-wrap, \.ant-modal'\)/);
});
