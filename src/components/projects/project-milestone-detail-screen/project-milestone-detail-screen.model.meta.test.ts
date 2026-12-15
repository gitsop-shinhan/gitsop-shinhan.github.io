import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const modelSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-detail-screen/model.ts'),
  'utf8',
);

const runtimeSource = readFileSync(
  join(process.cwd(), 'src/lib/projects/pms-milestone-runtime.ts'),
  'utf8',
);

const apiSource = readFileSync(
  join(process.cwd(), 'src/services/pms-api.ts'),
  'utf8',
);

test('milestone detail model builds meta items from creator name and relative timestamps instead of open-state text', () => {
  assert.doesNotMatch(modelSource, /tDetail\('metaStateOpen'\)/);
  assert.match(modelSource, /buildProjectDetailMetaItems\(\{/);
  assert.match(modelSource, /createdByName:\s*summary\.milestone\.authorName/);
  assert.match(modelSource, /createdAt:\s*summary\.milestone\.createdAt/);
  assert.match(modelSource, /updatedAt:\s*summary\.milestone\.updatedAt/);
});

test('milestone runtime resolves author name from normalized creator fields instead of hardcoded placeholder', () => {
  assert.match(apiSource, /createdByUserId\?:\s*string;/);
  assert.match(apiSource, /creatorUserName\?:\s*string;/);
  assert.match(apiSource, /createdByUserId:\s*toText\(/);
  assert.match(apiSource, /toText\(source\.creatorUserId\)/);
  assert.match(apiSource, /creatorUserName:\s*toText\(/);
  assert.match(runtimeSource, /const authorName = resolvePmsMilestoneAuthorName\(/);
  assert.match(runtimeSource, /authorName,\s*authorRole:/);
  assert.doesNotMatch(runtimeSource, /authorName:\s*'-'/);
});
