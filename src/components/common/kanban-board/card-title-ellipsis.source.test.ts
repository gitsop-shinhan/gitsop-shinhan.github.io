import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/kanban-board/index.tsx'),
  'utf8',
);

const stylesheet = readFileSync(
  join(process.cwd(), 'src/components/common/kanban-board/kanban-board.module.css'),
  'utf8',
);

test('kanban board card title renders through the shared cardTitle style', () => {
  assert.match(source, /<p className=\{styles\.cardTitle\}>\{title\}<\/p>/);
});

test('kanban board card title truncates to a single line with ellipsis', () => {
  assert.match(
    stylesheet,
    /\.cardTitle\s*\{[^}]*text-overflow:\s*ellipsis;[^}]*white-space:\s*nowrap;[^}]*\}/,
  );
});
