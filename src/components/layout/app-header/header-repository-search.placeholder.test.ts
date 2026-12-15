import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

type NavigationMessages = {
  nav?: {
    searchPlaceholder?: string;
  };
};

const koMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
) as NavigationMessages;

test('header search placeholder in Korean matches the latest copy', () => {
  assert.equal(koMessages.nav?.searchPlaceholder, '검색어를 입력해 주세요.');
});
