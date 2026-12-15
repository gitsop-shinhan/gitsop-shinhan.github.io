import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css',
  ),
  'utf8',
);

test('milestone browser right drawers use the drawer component elevated background token', () => {
  const detailDrawerContentBlock = css.match(/\.detailDrawer :global\(\.ant-drawer-content\)\s*\{[^}]+\}/)?.[0] ?? '';
  const detailDrawerBodyBlock = css.match(/\.detailDrawer :global\(\.ant-drawer-body\)\s*\{[^}]+\}/)?.[0] ?? '';
  const drawerContentBlock = css.match(/\.ticketDetailDrawer :global\(\.ant-drawer-content\)\s*\{[^}]+\}/)?.[0] ?? '';
  const drawerBodyBlock = css.match(/\.ticketDetailDrawer :global\(\.ant-drawer-body\)\s*\{[^}]+\}/)?.[0] ?? '';
  const screenSource = readFileSync(
    join(
      process.cwd(),
      'src/components/projects/project-milestone-browser-screen/index.tsx',
    ),
    'utf8',
  );

  assert.match(detailDrawerContentBlock, /background:\s*var\(--milestone-drawer-bg,\s*var\(--milestone-panel-bg\)\);/);
  assert.match(detailDrawerBodyBlock, /background:\s*var\(--milestone-drawer-bg,\s*var\(--milestone-panel-bg\)\);/);
  assert.match(drawerContentBlock, /background:\s*var\(--milestone-drawer-bg,\s*var\(--milestone-panel-bg\)\);/);
  assert.match(drawerBodyBlock, /background:\s*var\(--milestone-drawer-bg,\s*var\(--milestone-panel-bg\)\);/);
  assert.match(
    screenSource,
    /'--milestone-drawer-bg':\s*drawerComponentTokens\?\.colorBgElevated\s*\?\?\s*token\.colorBgElevated\s*\?\?\s*token\.colorBgContainer,/,
  );
});
