import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRepoCreateIntegrationOptions,
  DEFAULT_REPO_CREATE_INTEGRATION_KEYS,
} from './repo-create-integrations.ts';

test('buildRepoCreateIntegrationOptions falls back to the four known integration keys when the API list is empty', () => {
  assert.deepEqual(
    buildRepoCreateIntegrationOptions([]),
    [
      { value: 'aiAssistants', label: 'Tech AI' },
      { value: 'rinoSec', label: '지키리노' },
      { value: 'mattermost', label: 'Mattermost' },
      { value: 'bxmCheck', label: 'BXM' },
    ],
  );
});

test('buildRepoCreateIntegrationOptions keeps the default order and appends extra API keys once', () => {
  assert.deepEqual(
    buildRepoCreateIntegrationOptions([
      'mattermost',
      'customApi',
      'aiAssistants',
      'customApi',
      'bxmCheck',
    ]),
    [
      { value: 'aiAssistants', label: 'Tech AI' },
      { value: 'rinoSec', label: '지키리노' },
      { value: 'mattermost', label: 'Mattermost' },
      { value: 'bxmCheck', label: 'BXM' },
      { value: 'customApi', label: 'customApi' },
    ],
  );
});

test('DEFAULT_REPO_CREATE_INTEGRATION_KEYS exposes the canonical fallback keys for repo creation', () => {
  assert.deepEqual(
    DEFAULT_REPO_CREATE_INTEGRATION_KEYS,
    ['aiAssistants', 'rinoSec', 'mattermost', 'bxmCheck'],
  );
});
