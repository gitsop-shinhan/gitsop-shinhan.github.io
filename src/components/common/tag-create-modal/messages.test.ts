import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

type Messages = {
  repository?: {
    tagPage?: {
      createModal?: {
        validationNameNoWhitespace?: string;
      };
    };
  };
};

const readMessages = (fileName: 'ko.json' | 'en.json') => {
  return JSON.parse(
    readFileSync(join(process.cwd(), 'messages', fileName), 'utf8'),
  ) as Messages;
};

test('tag create modal exposes whitespace validation message for tag name in ko/en', () => {
  const koMessages = readMessages('ko.json');
  const enMessages = readMessages('en.json');

  assert.equal(
    koMessages.repository?.tagPage?.createModal?.validationNameNoWhitespace,
    'Tag명에는 공백 문자를 포함할 수 없습니다.',
  );
  assert.equal(
    enMessages.repository?.tagPage?.createModal?.validationNameNoWhitespace,
    'Tag name cannot include whitespace characters.',
  );
});
