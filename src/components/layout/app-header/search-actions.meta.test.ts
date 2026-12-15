import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/components/layout/app-header/search-actions.ts'),
  'utf8',
);

test('header search actions forwards the project keyword to PMS project search', () => {
  assert.match(
    tsx,
    /fetchPmsProjects\('APPROVED',\s*\{\s*projectName:\s*normalizedProjectName\s*\}\)/,
  );
});
