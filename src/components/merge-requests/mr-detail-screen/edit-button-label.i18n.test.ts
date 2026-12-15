import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const koMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
) as {
  mr: {
    detail: {
      editDescription: string;
    };
  };
};

const enMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/en.json'), 'utf8'),
) as {
  mr: {
    detail: {
      editDescription: string;
    };
  };
};

test('mr detail edit button label uses updated wording in i18n', () => {
  assert.equal(koMessages.mr.detail.editDescription, '수정');
  assert.equal(enMessages.mr.detail.editDescription, 'Update');
});
