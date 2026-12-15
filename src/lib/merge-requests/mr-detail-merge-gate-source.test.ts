import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('merge gate only requires RinoSec approval when the plugin is enabled', () => {
  assert.match(source, /const requiresRinoSecApproval = Boolean\(resolvedData\.ui\.pluginSettings\?\.rinoSec\);/);
  assert.match(source, /const isSecurityMergeApproved = !requiresRinoSecApproval \|\| testApproveStatus\.rinoSec;/);
});
