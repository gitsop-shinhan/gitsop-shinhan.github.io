import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const typesSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-detail-screen/types.ts',
  ),
  'utf8',
);

const contentSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-detail-screen/MilestoneDetailContent.tsx',
  ),
  'utf8',
);

const modelSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-detail-screen/model.ts',
  ),
  'utf8',
);

test('milestone detail info items carry a tone for figma-specific value emphasis', () => {
  assert.match(typesSource, /tone\?: 'default' \| 'secondary';/);
  assert.match(contentSource, /data-tone=\{item\.tone \?\? 'default'\}/);
  assert.match(modelSource, /\{ label: tDetail\('info\.startDate'\), value: summary\.milestone\.startDate, tone: 'secondary' \}/);
  assert.match(modelSource, /\{ label: tDetail\('info\.endDate'\), value: summary\.milestone\.endDate, tone: 'secondary' \}/);
});
