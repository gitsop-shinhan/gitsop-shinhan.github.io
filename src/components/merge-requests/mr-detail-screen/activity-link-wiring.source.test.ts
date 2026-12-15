import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const overviewTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx'),
  'utf8',
);

test('MR detail screen passes activity object click handling into the overview activity list', () => {
  assert.match(screenSource, /onActivityObjectClick=\{actions\.onActivityObjectClick\}/);
  assert.match(overviewTabSource, /onActivityObjectClick\?:\s*\(payload: ActivityObjectClickPayload\) => Promise<void> \| void;/);
  assert.match(overviewTabSource, /onActivityObjectClick,\n/s);
  assert.match(overviewTabSource, /<ReviewThreadList[\s\S]*onActivityObjectClick=\{onActivityObjectClick\}/);
});
