import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

const mrCreateTypesSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/types.ts'),
  'utf8',
);

const mrCreateActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/_actions/mr-create.actions.ts',
  ),
  'utf8',
);

test('MR create commit summary keeps a stable commit identifier from the branch payload', () => {
  assert.match(
    mrCreateTypesSource,
    /sha\?: string;/,
  );
  assert.match(
    mrCreateActionsSource,
    /sha:\s*toText\(commit\?\.id\),/,
  );
  assert.doesNotMatch(
    mrCreateActionsSource,
    /sha:\s*toText\(commit\?\.id\)\s*\?\?\s*shortSha,/,
  );
  assert.match(
    mrCreateScreenSource,
    /const copySha = commit\.sha \|\| '';/,
  );
  assert.doesNotMatch(
    mrCreateScreenSource,
    /const copySha = commit\.sha \|\| commit\.shortSha \|\| '';/,
  );
});

test('MR create blocks submission and shows an inline branch error when both branches point at the same latest commit', () => {
  assert.match(
    mrCreateScreenSource,
    /const sameCommitError = useMemo\(\(\) => \{/,
  );
  assert.match(
    mrCreateScreenSource,
    /selectedSource\?\.commit\?\.sha[\s\S]*selectedTarget\?\.commit\?\.sha[\s\S]*===/,
  );
  assert.match(
    mrCreateScreenSource,
    /tMrCreate\('validation\.noChangesBetweenBranches'\)/,
  );
  assert.match(
    mrCreateScreenSource,
    /const branchBlockingError = branchActionError \|\| sameBranchError \|\| sameCommitError \|\| pairRule\?\.message \|\| null;/,
  );
  assert.match(
    mrCreateScreenSource,
    /<Alert type="error" showIcon title=\{branchBlockingError\} \/>/,
  );
});

test('MR create shows the branch-not-found alert copy when branch commit fetch fails after selection', () => {
  assert.match(
    mrCreateScreenSource,
    /setBranchActionError\(getErrorMessage\(\s*[\s\S]*tMrCreate\('error\.branchNotFound'\),\s*\)\);/,
  );
});
