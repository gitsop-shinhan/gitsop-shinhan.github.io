import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/[pipelineId]/_actions/pipeline-detail.actions.ts',
  ),
  'utf8',
);

test('pipeline detail target resolution does not fall back to another GitLab pipeline when the requested id is missing from the list response', () => {
  assert.match(source, /return pipelines\.find\(\(item\) => String\(item\.id \?\? ''\) === pipelineIid\);/);
  assert.doesNotMatch(source, /return \[\.\.\.pipelines\]\s*\.sort\(\(left, right\) => Number\(right\.id \?\? 0\) - Number\(left\.id \?\? 0\)\)\[0\];/);
});

test('pipeline detail loading keeps using the route pipeline id even when the list response has no matching item', () => {
  assert.match(source, /: normalizePipelineIid\(targetPipeline\?\.id \?\? payload\.pipelineIid\);/);
  assert.match(source, /if \(!resolvedPipelineIid\) \{/);
  assert.doesNotMatch(source, /if \(!resolvedPipelineIid \|\| !targetPipeline\) \{/);
});

test('pipeline detail loading guards Jenkins commit and ref resolution behind a concrete target pipeline', () => {
  assert.match(
    source,
    /const resolvedCommitSha = isJenkinsPipeline && resolvedJenkinsTarget && targetPipeline[\s\S]*?resolveJenkinsBuildCommitSha\(targetPipeline, resolvedJenkinsTarget\.build\)/,
  );
  assert.match(
    source,
    /const resolvedRefName = isJenkinsPipeline && resolvedJenkinsTarget && targetPipeline[\s\S]*?resolveJenkinsBuildRefName\(targetPipeline, resolvedJenkinsTarget\.build\)/,
  );
});
