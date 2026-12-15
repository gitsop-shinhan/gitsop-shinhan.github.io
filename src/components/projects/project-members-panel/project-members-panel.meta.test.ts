import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsxSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-members-panel/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-members-panel/project-members-panel.module.css'),
  'utf8',
);

test('project members panel protects the cleared search box from a stale search event after selection', () => {
  assert.match(tsxSource, /beginProjectMemberSearchReset/);
  assert.match(tsxSource, /resolveProjectMemberSearchKeyword/);
});

test('project members panel keeps select value cleared after member selection', () => {
  assert.match(tsxSource, /value=\{null\}/);
});

test('project members panel uses a plain container instead of antd Card wrappers', () => {
  assert.doesNotMatch(tsxSource, /import\s*\{[^}]*\bCard\b/);
  assert.doesNotMatch(tsxSource, /<Card/);
});

test('project members panel uses shared close icon and figma-sized remove icon token', () => {
  assert.match(
    tsxSource,
    /import \{ CloseOutlined \} from '@\/components\/common\/icons';/,
  );
  assert.match(
    tsxSource,
    /--project-members-remove-icon-size': '14px'/,
  );
  assert.match(
    tsxSource,
    /icon=\{<CloseOutlined className=\{styles\.removeIcon\} \/>\}/,
  );
});

test('project members panel aligns member tertiary text with token color and fixed remove button size', () => {
  assert.match(
    tsxSource,
    /const tertiaryTextColor = token\.colorTextTertiary \?\? token\.colorTextDescription \?\? token\.colorTextSecondary;/,
  );
  assert.match(
    tsxSource,
    /'--project-members-text-tertiary': tertiaryTextColor/,
  );
  assert.match(
    tsxSource,
    /<Typography\.Text[\s\S]*className=\{styles\.memberPanelTitle\}[\s\S]*style=\{\{ color: 'var\(--project-members-panel-title-color\)' \}\}/,
  );

  const memberSecondaryLabelBlock = cssSource.match(/\.memberSecondaryLabel\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(memberSecondaryLabelBlock, /color:\s*var\(--project-members-text-tertiary\);/);

  const removeButtonBlock = cssSource.match(/\.removeButton\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(removeButtonBlock, /width:\s*var\(--ant-control-height-sm,\s*28px\);/);
  assert.match(removeButtonBlock, /height:\s*var\(--ant-control-height-sm,\s*28px\);/);
  assert.match(removeButtonBlock, /padding:\s*0;/);
});
