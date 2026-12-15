import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const navigationSource = readFileSync(
  join(process.cwd(), 'src/lib/activity/navigation.ts'),
  'utf8',
);

test('activity navigation recognizes security tokens and routes them to the repo security tab', () => {
  assert.match(navigationSource, /const SECURITY_TOKEN_REGEX = \/\^security\\s\+\!\?\(\\d\+\)\$\/i/);
  assert.match(navigationSource, /kind: 'security'/);
  assert.match(navigationSource, /buildRepositorySecurityTabPath/);
  assert.match(navigationSource, /deployCode: parsedToken\.value/);
});

test('dashboard security action resolves repo security tab paths with deployCode from mrInfoSeq', () => {
  assert.match(navigationSource, /export const buildActivitySecurityPath = async/);
  assert.match(navigationSource, /resolveRepoRouteInfoByProjectId/);
  assert.match(navigationSource, /deployCode: input\.deployCode/);
});

test('activity navigation recognizes project and ticket tokens and routes them to PMS pages', () => {
  assert.match(navigationSource, /const PROJECT_TOKEN_REGEX = \/\^project\\s\+\(\\d\+\)\$\/i/);
  assert.match(navigationSource, /const TICKET_TOKEN_REGEX = \/\^ticket\\s\+\(\\d\+\)\$\/i/);
  assert.match(navigationSource, /const MILESTONE_TOKEN_REGEX = \/\^milestone\\s\+\(\\d\+\)\$\/i/);
  assert.match(navigationSource, /kind: 'project'/);
  assert.match(navigationSource, /kind: 'ticket'/);
  assert.match(navigationSource, /kind: 'milestone'/);
  assert.match(navigationSource, /buildPmsTaskDetailPath/);
  assert.match(navigationSource, /buildPmsMilestoneDetailPath/);
  assert.match(navigationSource, /buildPmsMilestoneQueryString/);
  assert.match(navigationSource, /return `\/og\/\$\{input\.organizationCode\}\/projects\/\$\{encodeURIComponent\(parsedToken\.value\)\}`/);
});
