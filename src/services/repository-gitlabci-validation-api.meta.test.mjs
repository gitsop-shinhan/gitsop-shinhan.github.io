import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const serviceSource = readFileSync(
  join(process.cwd(), 'src/services/repository-gitlabci-validation-api.ts'),
  'utf8',
);

test('defines gitlab ci validation view state model', () => {
  assert.match(
    serviceSource,
    /status:\s*'idle'\s*\|\s*'loading'\s*\|\s*'valid'\s*\|\s*'invalid'\s*\|\s*'apiError'/,
  );
});

test('formats invalid message with backend detail and bracket guard', () => {
  assert.match(
    serviceSource,
    /const baseMessage = '이 Gitlab CI\/CD 구성은 유효하지 않습니다\.';/,
  );
  assert.match(
    serviceSource,
    /trimmedDetail\.startsWith\('\('\)/,
  );
  assert.match(
    serviceSource,
    /\`\$\{baseMessage\} \(\$\{trimmedDetail\}\)\`/,
  );
});

test('uses errors first then warnings for invalid detail', () => {
  assert.match(
    serviceSource,
    /errors\?\.\[0\]\s*\?\?\s*warnings\?\.\[0\]\s*\?\?\s*''/,
  );
  assert.match(
    serviceSource,
    /valid === true/,
  );
});

test('calls gitlab ci validation endpoint with projectId and branch ref', () => {
  assert.match(
    serviceSource,
    /postGitProjectsProjectIdGitlabci\(/,
  );
  assert.match(
    serviceSource,
    /pathParams:\s*\{\s*projectId\s*\}/,
  );
  assert.match(
    serviceSource,
    /ref:\s*branchName/,
  );
  assert.match(
    serviceSource,
    /content,\s*/,
  );
});
