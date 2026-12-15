import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx',
  ),
  'utf8',
);

test('overview tab renders nothing instead of an empty-state block when the MR description is missing', () => {
  assert.doesNotMatch(
    tsx,
    /<Empty image=\{\(<RepositoryEmptyStateImage \/>\)\} description=\{t\('detail\.noDescription'\)\} \/>/,
  );
  assert.doesNotMatch(
    tsx,
    /import RepositoryEmptyStateImage from '@\/components\/common\/repository-empty-state-image';/,
  );
  assert.match(
    tsx,
    /\) : descriptionDraft \? \(\s*<div className=\{styles\.markdown\}>[\s\S]*?\n        \) : null/,
  );
});
