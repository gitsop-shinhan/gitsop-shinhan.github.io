import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/kanban-board/index.tsx'),
  'utf8',
);

test('kanban assignee photo avatar uses shared ProfileAvatar rendering with image fallback support', () => {
  assert.match(source, /import ProfileAvatar from '@\/components\/common\/profile-avatar';/);
  assert.match(source, /avatarSrc=\{assignee\.photoSrc\}/);
  assert.match(source, /size=\{24\}/);
  assert.doesNotMatch(source, /import Image from 'next\/image';/);
});

test('kanban initial avatar does not override shared profile avatar colors', () => {
  assert.match(source, /assignee\.type === 'photo'/);
  assert.doesNotMatch(source, /backgroundColor:\s*assignee\.backgroundColor/);
  assert.doesNotMatch(source, /color:\s*assignee\.textColor/);
});
