import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/projects/kanban/_components/ProjectKanbanPageContent.tsx'),
  'utf8',
);

test('kanban assignee profile lookup falls back to user-name based resolution when user-id lookup misses avatars', () => {
  assert.match(source, /resolveProfilesByUserIds,\s*resolveProfilesByUserNames,/);
  assert.match(source, /const assigneeUserNameById = useMemo\(/);
  assert.match(source, /const profilesByUserId = await resolveProfilesByUserIds\(assigneeLookupUserIds\);/);
  assert.match(source, /const profilesByUserName = await resolveProfilesByUserNames\(assigneeLookupUserNames\);/);
  assert.match(source, /mergedProfiles\.set\(userId,\s*\{[\s\S]*lookupKey:\s*userId,[\s\S]*userId,[\s\S]*\}\);/);
});
