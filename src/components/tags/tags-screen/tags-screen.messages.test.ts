import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

type Messages = {
  repository?: {
    tagPage?: {
      list?: {
        deleteSuccess?: string;
        deleteModal?: {
          body?: string;
        };
      };
      createModal?: {
        createSuccess?: string;
      };
    };
  };
};

const readMessages = (fileName: 'ko.json' | 'en.json') => {
  return JSON.parse(
    readFileSync(join(process.cwd(), 'messages', fileName), 'utf8'),
  ) as Messages;
};

test('tag messages keep the name placeholder unquoted so next-intl can interpolate it', () => {
  const koMessages = readMessages('ko.json');
  const enMessages = readMessages('en.json');

  assert.equal(
    koMessages.repository?.tagPage?.list?.deleteModal?.body,
    '{name} 태그를 삭제하면 되돌릴 수 없습니다.',
  );
  assert.equal(
    koMessages.repository?.tagPage?.list?.deleteSuccess,
    '태그 {name}가 삭제되었습니다.',
  );
  assert.equal(
    koMessages.repository?.tagPage?.createModal?.createSuccess,
    '태그 {name}가 생성되었습니다.',
  );

  assert.equal(
    enMessages.repository?.tagPage?.list?.deleteModal?.body,
    'Deleting tag {name} cannot be undone.',
  );
  assert.equal(
    enMessages.repository?.tagPage?.list?.deleteSuccess,
    'Tag {name} has been deleted.',
  );
  assert.equal(
    enMessages.repository?.tagPage?.createModal?.createSuccess,
    'Tag {name} has been created.',
  );
});
