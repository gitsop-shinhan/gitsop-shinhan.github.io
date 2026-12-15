import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const componentSource = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/review-thread-list.module.css'),
  'utf8',
);

test('activity edit actions render the edit icon at the small icon token size', () => {
  assert.match(
    componentSource,
    /renderActivityActionButton\(\s*'edit',\s*<EditOutlined style=\{\{ fontSize: token\.fontSizeIcon \}\} \/>/,
  );
});

test('activity edit actions use an 8px radius button override', () => {
  assert.match(componentSource, /className:\s*styles\.activityIconButtonEdit/);
  assert.match(
    cssSource,
    /\.activityIconButtonEdit\s*\{[\s\S]*border-radius:\s*8px !important;/,
  );
});
