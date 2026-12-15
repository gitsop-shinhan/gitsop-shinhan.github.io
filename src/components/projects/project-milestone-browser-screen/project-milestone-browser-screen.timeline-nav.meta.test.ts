import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/index.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css',
  ),
  'utf8',
);

test('timeline period navigation uses Ant circle buttons without local arrow button chrome', () => {
  const periodGroupBlock = tsx.match(
    /<div className=\{styles\.timelinePeriodGroup\}>[\s\S]*?<\/div>/,
  )?.[0] ?? '';

  assert.match(
    periodGroupBlock,
    /<Button[\s\S]*?shape='circle'[\s\S]*?icon=\{<LeftOutlined \/>\}[\s\S]*?aria-label=\{data\.timeline\.previousButtonLabel\}/,
  );
  assert.match(
    periodGroupBlock,
    /<Button[\s\S]*?shape='circle'[\s\S]*?icon=\{<RightOutlined \/>\}[\s\S]*?aria-label=\{data\.timeline\.nextButtonLabel\}/,
  );
  assert.doesNotMatch(periodGroupBlock, /<button/);
  assert.doesNotMatch(periodGroupBlock, /styles\.timelineArrowButton/);
  assert.doesNotMatch(css, /\.timelineArrowButton\s*\{/);
});
