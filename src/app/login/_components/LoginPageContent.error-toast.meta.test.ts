import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/app/login/_components/LoginPageContent.tsx'),
  'utf8',
);

test('login page uses a keyed error toast so the same red error does not stack below itself', () => {
  assert.match(
    source,
    /message\.open\(\{\s*type: 'error',\s*content: loginState\.error,\s*key: 'login-error'/,
  );
  assert.doesNotMatch(source, /message\.error\(loginState\.error\);/);
});
