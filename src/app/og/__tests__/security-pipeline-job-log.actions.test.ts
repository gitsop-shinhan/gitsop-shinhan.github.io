import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(join(
  process.cwd(),
  'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/securities/[secId]/pipelines/[buildId]/stages/[stageId]/log/_actions/security-pipeline-job-log.actions.ts',
), 'utf8');

test('security pipeline job log actions wire a back action to the security pipeline detail route', () => {
  assert.match(source, /const buildSecurityPipelineDetailPath = \(/);
  assert.match(source, /onBackToPipelineDetail:\s*async\s*\(\)\s*=>\s*\{/);
  assert.match(
    source,
    /options\.push\(buildSecurityPipelineDetailPath\(\s*payload,\s*options\.secId,\s*payload\.pipelineIid,\s*options\.preservedQueryString,\s*\)\)/,
  );
});
