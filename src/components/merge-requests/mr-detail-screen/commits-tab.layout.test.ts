import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const commitsTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/commits-tab.tsx'),
  'utf8',
);

test('MR commits tab renders without an outer card shell or wrapper padding', () => {
  assert.doesNotMatch(commitsTabSource, /className=\{styles\.embeddedPanel\}/);
  assert.match(commitsTabSource, /<CommitList items=\{commits\} actions=\{actions\} emptyClassName=\{styles\.embeddedEmptyState\} \/>/);
  assert.doesNotMatch(commitsTabSource, /import \{ Card \} from 'antd';/);
  assert.doesNotMatch(commitsTabSource, /<Card[\s\S]*variant="borderless"/);
});
