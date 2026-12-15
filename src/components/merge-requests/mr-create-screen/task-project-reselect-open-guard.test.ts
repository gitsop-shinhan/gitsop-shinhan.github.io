import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

test('MR create keeps the ticket dropdown open across the project-to-ticket step on re-entry', () => {
  assert.match(source, /const skipTaskSelectCloseRef = useRef\(false\);/);

  const openChangeBlock = source.match(
    /const handleTaskSelectOpenChange = \(open: boolean\) => \{[\s\S]*?\n  \};/,
  )?.[0] ?? '';

  assert.match(
    openChangeBlock,
    /if \(!open && skipTaskSelectCloseRef\.current\) \{\s*skipTaskSelectCloseRef\.current = false;\s*return;\s*\}/,
  );
  assert.match(openChangeBlock, /skipTaskSelectCloseRef\.current = false;/);

  const projectSelectionBlock = source.match(
    /if \(option\.kind === 'project' && typeof option\.projectId === 'number'\) \{[\s\S]*?return;\n\s*\}/,
  )?.[0] ?? '';

  assert.match(projectSelectionBlock, /skipTaskSelectCloseRef\.current = true;/);
  assert.doesNotMatch(projectSelectionBlock, /window\.setTimeout\(/);
});
