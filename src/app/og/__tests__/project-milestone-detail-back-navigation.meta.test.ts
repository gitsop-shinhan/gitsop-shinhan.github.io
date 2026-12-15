import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageContentSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/[milestoneId]/_components/ProjectMilestoneDetailPageContent.tsx',
  ),
  'utf8',
);

test('milestone detail back action returns to list view explicitly when detail was opened from the list view', () => {
  assert.match(
    pageContentSource,
    /const openedFromListView = searchParams\.get\('view'\)\?\.trim\(\) === 'list';/,
  );
  assert.match(
    pageContentSource,
    /if \(openedFromListView\) \{[\s\S]*?router\.push\(`\/og\/\$\{organizationCode\}\/projects\/milestones\$\{buildPmsMilestoneQueryString\(\{[\s\S]*?view:\s*'list'[\s\S]*?\}\)\}`\);[\s\S]*?return;/,
  );
});

test('milestone detail back action otherwise prefers browser history and falls back to milestone browser route', () => {
  assert.match(
    pageContentSource,
    /onBack:\s*async \(\) => \{[\s\S]*?router\.back\(\);/,
  );
  assert.match(
    pageContentSource,
    /window\.history\.length > 1/,
  );
  assert.match(
    pageContentSource,
    /router\.push\(`\/og\/\$\{organizationCode\}\/projects\/milestones\$\{buildPmsMilestoneQueryString\(/,
  );
});
