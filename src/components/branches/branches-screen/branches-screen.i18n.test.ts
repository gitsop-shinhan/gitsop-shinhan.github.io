import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const koMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
) as {
  repository?: {
    branchPage?: {
      list?: {
        default?: string;
        protected?: string;
      };
    };
  };
};

test('branches page Korean status labels use English fallback copy', () => {
  assert.equal(koMessages.repository?.branchPage?.list?.default, 'Default');
  assert.equal(koMessages.repository?.branchPage?.list?.protected, 'Protected');
});
