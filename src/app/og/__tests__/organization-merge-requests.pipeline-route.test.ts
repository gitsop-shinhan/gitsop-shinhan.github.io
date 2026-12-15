import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageContentSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/merge-requests/_components/OrganizationMergeRequestsPageContent.tsx',
  ),
  'utf8',
);

const hookSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/merge-requests/_hooks/useMergeRequests.ts',
  ),
  'utf8',
);

test('organization MR list enriches rows with the latest matching pipeline id', () => {
  assert.match(hookSource, /pipelineIid:\s*matched\[0\]\s*\?\s*String\(matched\[0\]\.id\s*\?\?\s*''\)\s*:\s*undefined,/);
});

test('organization MR list routes pipeline tag clicks to the repository pipeline detail page', () => {
  assert.match(pageContentSource, /const buildRepoPipelinePath = useCallback\(\(/);
  assert.match(pageContentSource, /router\.push\(buildRepoPipelinePath\(row\.projectName,\s*row\.pipelineIid,\s*row\.sourceBranch\)\);/);
  assert.match(pageContentSource, /const normalizedPipelineIid = pipelineIid\?\.trim\(\);/);
  assert.match(pageContentSource, /return queryString \? `\$\{basePath\}\/pipelines\/\$\{encodeURIComponent\(normalizedPipelineIid\)\}\?\$\{queryString\}` : `\$\{basePath\}\/pipelines\/\$\{encodeURIComponent\(normalizedPipelineIid\)\}`;/);
});
