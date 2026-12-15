import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/mr-detail-screen.module.css'),
  'utf8',
);

test('conflict guide modal uses the figma-style information layout', () => {
  assert.match(screenSource, /className=\{styles\.conflictGuideModal\}/);
  assert.match(screenSource, /className=\{styles\.conflictGuideShell\}/);
  assert.match(screenSource, /className=\{styles\.conflictGuideIcon\}/);
  assert.match(screenSource, /className=\{styles\.conflictGuideCodeBlock\}/);
  assert.match(screenSource, /<BasicModal\.ConfirmButton[\s\S]*onClick=\{\(\) => setIsConflictGuideOpen\(false\)\}/);
  assert.doesNotMatch(screenSource, /<ol className=\{styles\.conflictGuideList\}>/);
});

test('conflict guide modal hides the shared modal header and retunes body spacing', () => {
  assert.match(cssSource, /\.conflictGuideModal\.conflictGuideModal :global\(\.ant-modal-header\) \{/);
  assert.match(cssSource, /display: none !important;/);
  assert.match(cssSource, /\.conflictGuideModal\.conflictGuideModal :global\(\.ant-modal-body\) \{/);
  assert.match(cssSource, /\.conflictGuideModal\.conflictGuideModal :global\(\.ant-modal-footer\) \{/);
  assert.doesNotMatch(cssSource, /\.conflictGuideList\s*\{/);
});

test('conflict guide modal matches key figma metrics and block styling', () => {
  assert.match(screenSource, /width=\{400\}/);
  assert.match(screenSource, /InfoCircleFilled style=\{\{ color: token\.colorInfo, fontSize: 24 \}\}/);
  assert.match(cssSource, /\.conflictGuideBody\s*\{[\s\S]*padding: 20px 24px 0;/);
  assert.match(cssSource, /\.conflictGuideModal\.conflictGuideModal :global\(\.ant-modal-footer\) \{[\s\S]*padding: 12px 24px 20px 60px !important;/);
  assert.match(cssSource, /\.conflictGuideCodeBlock\s*\{[\s\S]*width: 100%;/);
  assert.match(cssSource, /\.conflictGuideCodeBlock\s*\{[\s\S]*background: rgba\(150, 150, 150, 0\.07\);/);
  assert.match(cssSource, /\.conflictGuideCodeBlock\s*\{[\s\S]*border: 1px solid rgba\(100, 100, 100, 0\.2\);/);
  assert.match(cssSource, /\.conflictGuideCodeBlock\s*\{[\s\S]*border-bottom-width: 1\.5px;/);
  assert.match(cssSource, /\.conflictGuideCodeBlock\s*\{[\s\S]*border-radius: 3px;/);
  assert.match(cssSource, /\.conflictGuideTitle\s*\{[\s\S]*letter-spacing: 0;/);
  assert.match(cssSource, /\.conflictGuideNoticeText\s*\{[\s\S]*letter-spacing: 0;/);
  assert.match(cssSource, /\.conflictGuideCodeLine\s*\{[\s\S]*letter-spacing: 0;/);
  assert.doesNotMatch(cssSource, /\.conflictGuide(?:Title|NoticeText|CodeLine)\s*\{[\s\S]*--mr-detail-/);
});
