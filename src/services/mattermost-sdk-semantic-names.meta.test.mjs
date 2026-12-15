import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const serviceSource = readFileSync(
  join(process.cwd(), 'src/services/mattermost-api.ts'),
  'utf8',
);
const endpointSource = readFileSync(
  join(process.cwd(), 'lib/mattermost-sdk/src/endpoints/v4.ts'),
  'utf8',
);
const typesSource = readFileSync(
  join(process.cwd(), 'lib/mattermost-sdk/src/types/v4.ts'),
  'utf8',
);

test('mattermost service uses semantic sdk names', () => {
  assert.match(serviceSource, /\bgetChannel\b/);
  assert.doesNotMatch(serviceSource, /\bgetV4ChannelsChannelId\b/);
});

test('mattermost sdk endpoint module exports semantic function names', () => {
  assert.match(endpointSource, /export async function\s+getChannel\b/);
  assert.doesNotMatch(endpointSource, /export async function\s+getV4ChannelsChannelId\b/);
});

test('mattermost sdk companion types use semantic stems', () => {
  assert.match(typesSource, /export type\s+GetChannelRequest\b/);
  assert.doesNotMatch(typesSource, /export type\s+GetV4ChannelsChannelIdRequest\b/);
});
