import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/auth/login-screen/index.tsx'),
  'utf8',
);

test('only Login submits credentials and the temporary button works without input', () => {
  assert.equal(screenSource.match(/<LoginAuthButton /g)?.length, 2);
  assert.match(screenSource, /htmlType="submit" disabled=\{!isAuthReady \|\| pending\}/);
  assert.match(screenSource, /htmlType="button" disabled=\{pending\} onClick=\{onTest\}/);
  assert.doesNotMatch(screenSource, /initialValues|normalizeEmployeeNumber|forgotPassword/);
});
