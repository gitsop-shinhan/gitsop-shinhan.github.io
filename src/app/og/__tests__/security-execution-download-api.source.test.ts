import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const apisSource = readFileSync(
  join(process.cwd(), 'src/services/apis.ts'),
  'utf8',
);

const pageContentSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/securities/[secId]/_components/SecurityExecutionPageContent.tsx',
  ),
  'utf8',
);

test('security execution download calls mgnt vuln download endpoint as blob', () => {
  assert.match(apisSource, /export async function downloadSecurityVulnerabilityReport/);
  assert.match(apisSource, /url:\s*`\/mgnt\/sec\/\$\{encodeURIComponent\(vulnId\)\}\/download`/);
  assert.match(apisSource, /responseType:\s*'blob'/);
});

test('security execution page downloads through api instead of building csv on the client', () => {
  assert.match(pageContentSource, /downloadSecurityVulnerabilityReport\(getApiClient\(\),\s*downloadVulnId\)/);
  assert.match(pageContentSource, /throw new Error\('현재는 다운로드 할 수 없습니다\.'\)/);
  assert.doesNotMatch(pageContentSource, /onExportCsv/);
  assert.doesNotMatch(pageContentSource, /buildSecurityExecutionCsv/);
  assert.doesNotMatch(pageContentSource, /formatSecurityExecutionExportTimestamp/);
  assert.doesNotMatch(pageContentSource, /downloadTextFile/);
});
