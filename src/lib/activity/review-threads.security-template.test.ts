import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-threads.ts'),
  'utf8',
);

test('security activities fall back to security pipeline build ids when mrInfoSeq is absent', () => {
  assert.match(
    source,
    /securityLink:\s*input\.mrInfoSeq[\s\S]*input\.context\.latestSecurityPipeline\?\.buildId[\s\S]*`#\$\{input\.context\.latestSecurityPipeline\.buildId\}`/,
  );
});
