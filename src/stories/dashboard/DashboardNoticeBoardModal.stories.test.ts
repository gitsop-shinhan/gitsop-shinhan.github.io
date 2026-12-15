import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/stories/dashboard/DashboardNoticeBoardModal.stories.tsx'),
  'utf8',
);

test('dashboard notice board modal story provides a query client for react-query hooks', () => {
  assert.match(source, /QueryClientProvider/);
  assert.match(source, /new QueryClient/);
});
