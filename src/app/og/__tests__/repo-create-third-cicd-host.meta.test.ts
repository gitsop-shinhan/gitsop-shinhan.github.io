import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/groups/repo-create-request-screen/index.tsx',
  ),
  'utf8',
);

const formSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/new/_components/CreateRepoForm.tsx',
  ),
  'utf8',
);

test('repo create screen renders host select for non-jenkins non-gitlab tool with selected tool label', () => {
  assert.match(
    screenSource,
    /const isOtherCicdTool = hasTextValue\(selectedCicdTool\)\s*&&\s*!isJenkinsTool\s*&&\s*!isGitLabTool;/,
  );
  assert.match(
    screenSource,
    /const customCicdHostLabel = `\$\{selectedCicdToolLabel\} 호스트`;/,
  );
  assert.match(
    screenSource,
    /const customCicdHostPlaceholder = `\$\{selectedCicdToolLabel\} 호스트 선택`;/,
  );
  assert.match(
    screenSource,
    /isOtherCicdTool[\s\S]*?<Form\.Item[\s\S]*?label=\{customCicdHostLabel\}[\s\S]*?name="cicdId"[\s\S]*?options=\{data\.jenkinsHostOptions\}/,
  );
});

test('repo create screen requires cicdId for non-jenkins tools when pipeline mapping is enabled', () => {
  assert.match(
    screenSource,
    /const pipelineMappingReady = !pipelineMappingEnabled \|\| \([\s\S]*?isJenkinsTool\s*\?\s*hasTextValue\(values\.cicdId\)\s*&&\s*hasTextValue\(jenkinsJobs\[0\]\)\s*:\s*hasTextValue\(values\.cicdId\)[\s\S]*?\);/,
  );
});

test('repo create form fetches host list for all selected tools except gitlab variant endpoint', () => {
  assert.match(
    formSource,
    /const shouldFetchJenkinsStyleHosts = Boolean\(selectedCicdTool\) && !isGitLabTool;/,
  );
  assert.match(
    formSource,
    /jenkinsHostsQuery = useQuery\(\{[\s\S]*?enabled:\s*shouldFetchJenkinsStyleHosts,/,
  );
});
