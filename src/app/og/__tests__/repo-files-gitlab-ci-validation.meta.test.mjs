import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const blobDetailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/blob/[...filePath]/page.tsx',
  ),
  'utf8',
);
const contentsHeaderSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/_components/ContentsHeader.tsx',
  ),
  'utf8',
);

const apisSource = readFileSync(
  join(process.cwd(), 'src/services/apis.ts'),
  'utf8',
);

test('services apis exports gitlab ci validation endpoint wrapper', () => {
  assert.match(
    apisSource,
    /postGitProjectsProjectIdGitlabci/,
  );
});

test('blob detail page wires gitlab ci config-only validation with branch ref', () => {
  assert.match(
    blobDetailPageSource,
    /repository-gitlabci-validation-api/,
  );
  assert.match(
    blobDetailPageSource,
    /repository-gitlab-ci/,
  );
  assert.match(
    blobDetailPageSource,
    /isGitlabCiConfigFileName\(fileName\)/,
  );
  assert.match(
    blobDetailPageSource,
    /validateGitlabCiYamlFile\(\{/,
  );
  assert.match(
    blobDetailPageSource,
    /branchName:\s*branch/,
  );
});

test('blob detail page renders validation alert', () => {
  assert.match(
    blobDetailPageSource,
    /<Alert/,
  );
});

test('blob detail page avoids duplicate invalid detail in alert title when details list exists', () => {
  assert.match(
    blobDetailPageSource,
    /const hasValidationDetails = gitlabCiValidationViewState\.errors\.length > 0\s*\|\|\s*gitlabCiValidationViewState\.warnings\.length > 0;/,
  );
  assert.match(
    blobDetailPageSource,
    /if \(hasValidationDetails\) \{\s*return formatGitlabCiInvalidMessage\(\);\s*\}/,
  );
});

test('contents header renders gitlab icon on gitlab ci config blob title row', () => {
  assert.match(
    contentsHeaderSource,
    /GitlabLogo500RgbPng/,
  );
  assert.match(
    contentsHeaderSource,
    /repository-gitlab-ci/,
  );
  assert.match(
    contentsHeaderSource,
    /isGitlabCiConfigFileName\(contentTitle\)/,
  );
  assert.match(
    contentsHeaderSource,
    /<Image[\s\S]*src=\{GitlabLogo500RgbPng\}/,
  );
});
