import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/normalizers/security.ts'),
  'utf8',
);

test('normalizeSecurityExecutionDetail maps approveCheck from the security detail root', () => {
  assert.match(
    source,
    /approveCheck:\s*toBooleanLike\(secInfoRoot\?\.approveCheck\)\s*\?\?\s*undefined/,
  );
});

test('normalizeSecurityExecutionDetail maps deployCode from bankCode', () => {
  assert.match(
    source,
    /deployCode:\s*resolveSecurityExecutionDeployCode\(secInfoRoot\?\.bankCode\)/,
  );
});

test('normalizeSecurityExecutionDetail exposes optional comment author metadata without hard dependency', () => {
  assert.match(
    source,
    /const resolveCommentAuthorUserId = \(record: RawRecord \| undefined\): string \| undefined => \(\s*toText\(\s*record\?\.createUserId[\s\S]*record\?\.commentUserId,\s*\) \?\? undefined\s*\);/s,
  );
  assert.match(
    source,
    /commentAuthorUserId:\s*resolveCommentAuthorUserId\(secInfoRoot\)/,
  );
});

test('normalizeSecurityExecutionDetail exposes comment text separately from checker summary', () => {
  assert.match(
    source,
    /checkerSummary:\s*toNonEmptyText\(secInfoRoot\?\.comment,\s*'-'\)/,
  );
  assert.match(
    source,
    /commentText:\s*toText\(secInfoRoot\?\.comment\)\s*\?\?\s*undefined/,
  );
});

test('normalizeSecurityExecutionDetail maps branchName from secInfoData.branch only', () => {
  assert.match(
    source,
    /branchName:\s*toText\(secInfoRoot\?\.branch\)\s*\?\?\s*''/,
  );
});

test('normalizeSecurityExecutionDetail exposes nested vulnId for downloads', () => {
  assert.match(source, /vulnId\?:\s*string;/);
  assert.match(
    source,
    /vulnId:\s*resolveSecurityVulnId\(nestedSecInfo\?\.vulnId\)/,
  );
});
