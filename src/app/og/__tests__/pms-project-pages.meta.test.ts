import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const detailPage = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/[pmsId]/page.tsx',
  ),
  'utf8',
);

const detailPageContent = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/[pmsId]/_components/ProjectDetailPageContent.tsx',
  ),
  'utf8',
);

const editPage = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/[pmsId]/edit/page.tsx',
  ),
  'utf8',
);

const editPageContent = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/[pmsId]/edit/_components/ProjectEditPageContent.tsx',
  ),
  'utf8',
);

test('project detail page keeps page.tsx as a thin wrapper without server-side project guards', () => {
  assert.doesNotMatch(detailPage, /notFound\(/);
  assert.doesNotMatch(detailPage, /fetchPmsProjectDetail/);
  assert.doesNotMatch(detailPage, /parsePmsProjectRouteParam/);
  assert.doesNotMatch(detailPage, /canAccessRequestedProjectDetail/);
  assert.match(
    detailPage,
    /<ProjectDetailPageContent\s+organizationCode=\{organizationCode\}\s+pmsId=\{pmsId\}\s*\/>/,
  );
});

test('project edit page keeps page.tsx as a thin wrapper without server-side project guards', () => {
  assert.doesNotMatch(editPage, /notFound\(/);
  assert.doesNotMatch(editPage, /fetchPmsProjectDetail/);
  assert.doesNotMatch(editPage, /parsePmsProjectRouteParam/);
  assert.doesNotMatch(editPage, /canAccessRequestedProjectDetail/);
  assert.match(
    editPage,
    /<ProjectEditPageContent\s+organizationCode=\{organizationCode\}\s+pmsId=\{pmsId\}\s*\/>/,
  );
});

test('project page content avoids depending on a new route-helper export at runtime', () => {
  assert.doesNotMatch(detailPageContent, /resolvePmsProjectClientPageState/);
  assert.doesNotMatch(editPageContent, /resolvePmsProjectClientPageState/);
});
