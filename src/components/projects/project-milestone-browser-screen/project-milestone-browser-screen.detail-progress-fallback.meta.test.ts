import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-browser-screen/index.tsx'),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css',
  ),
  'utf8',
);

test('milestone detail drawer progress rail keeps a non-color-mix fallback', () => {
  assert.match(
    tsx,
    /progressRailColor='var\(--milestone-detail-drawer-progress-rail\)'/,
  );

  const progressBarBlock = css.match(/\.detailDrawerProgressBar\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(
    progressBarBlock,
    /--milestone-detail-drawer-progress-rail:\s*var\(--milestone-panel-subtle-bg\);/,
  );

  assert.match(
    css,
    /@supports\s*\(color:\s*color-mix\(in srgb,\s*white 50%,\s*black\)\)\s*\{[\s\S]*?--milestone-detail-drawer-progress-rail:\s*color-mix\([\s\S]*?var\(--milestone-timeline-bar-fill\)\s*14%[\s\S]*?transparent[\s\S]*?\);[\s\S]*?\}/,
  );
});
