import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx'),
  'utf8',
);

test('overview tab does not branch on total vulnerability count for pass/fail messaging', () => {
  assert.doesNotMatch(source, /totalNewVulnerabilities\s*>\s*0/);
  assert.doesNotMatch(source, /securityDetected/);
  assert.doesNotMatch(source, /securityPassed/);
});
