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

test('timeline keeps at least sixteen row slots by rendering placeholder rows', () => {
  assert.match(tsx, /const TIMELINE_MIN_VISIBLE_ROWS = 16;/);
  assert.match(
    tsx,
    /const timelinePlaceholderRowCount = useMemo\(\(\) => \{\s*if \(timelineRowsWithRenderBar\.length === 0\) \{\s*return 0;\s*\}\s*return Math\.max\(0, TIMELINE_MIN_VISIBLE_ROWS - timelineRowsWithRenderBar\.length\);/s,
  );
  assert.match(
    tsx,
    /Array\.from\(\{ length: timelinePlaceholderRowCount \}\)\.map\(\(\_, index\) => \(\s*<div[\s\S]*?className=\{`\$\{styles\.timelineSidebarRow\} \$\{styles\.timelinePlaceholderRow\}`\}/s,
  );
  assert.match(
    tsx,
    /Array\.from\(\{ length: timelinePlaceholderRowCount \}\)\.map\(\(\_, index\) => \(\s*<div[\s\S]*?className=\{`\$\{styles\.timelineBodyRow\} \$\{styles\.timelinePlaceholderRow\}`\}/s,
  );
});
