import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/lib/projects/milestone-timeline-header.ts',
  ),
  'utf8',
);

test('today offset percent points to the center of the current day cell', () => {
  assert.match(source, /const todayOffsetPercent = todayOffsetDays >= 0 && todayOffsetDays <= totalDays/);
  assert.match(source, /\?\s*\(\(\s*todayOffsetDays \+ 0\.5\s*\) \/ totalDays\) \* 100/);
});
