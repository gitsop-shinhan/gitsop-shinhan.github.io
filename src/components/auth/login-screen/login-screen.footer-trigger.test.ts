import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/auth/login-screen/index.tsx'),
  'utf8',
);

test('the footer cannot bypass login', () => {
  assert.match(screenSource, /<footer className=\{styles.platformFooter\}>/);
  assert.doesNotMatch(screenSource, /handlePlatformFooterClick|bypassFaceRecognition/);
});
