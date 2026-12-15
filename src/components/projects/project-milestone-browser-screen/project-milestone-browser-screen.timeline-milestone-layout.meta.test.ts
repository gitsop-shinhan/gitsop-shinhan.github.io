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

test('milestone timeline bar always renders progress track/value without tight fallback branch', () => {
  assert.doesNotMatch(tsx, /row\.renderedBar\.layout !== 'tight'/);
  assert.match(
    tsx,
    /<span className=\{styles\.timelineMilestoneBarMetaGroup\}>[\s\S]*?<span className=\{styles\.timelineMilestoneProgressTrack\}[^>]*>[\s\S]*?<span className=\{`\$\{styles\.timelineBarValue\} \$\{styles\.timelineMilestoneBarValue\}`\}>/,
  );
});
