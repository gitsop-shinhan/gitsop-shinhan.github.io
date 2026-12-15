import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getRepositoryIntegrationPresentation,
  normalizeRepositoryIntegrationKey,
} from './repository-integration-presentation.ts';

test('normalizes admin plugin keys before resolving presentation', () => {
  assert.equal(normalizeRepositoryIntegrationKey('aiAssistants'), 'aiassistants');
  assert.equal(normalizeRepositoryIntegrationKey('bxmCheck'), 'bxmcheck');
  assert.equal(normalizeRepositoryIntegrationKey('rinoSec'), 'rinosec');
});

test('returns shared labels and tooltip keys for known integrations', () => {
  assert.deepEqual(getRepositoryIntegrationPresentation('aiAssistants'), {
    key: 'aiassistants',
    label: 'Tech AI',
    tooltipKey: 'techAi',
  });

  assert.deepEqual(getRepositoryIntegrationPresentation('mattermost'), {
    key: 'mattermost',
    label: 'Mattermost',
    tooltipKey: 'mattermost',
  });

  assert.deepEqual(getRepositoryIntegrationPresentation('bxmCheck'), {
    key: 'bxmcheck',
    label: 'BXM',
    tooltipKey: 'bxm',
  });
});

test('falls back to the raw key when the integration is unknown', () => {
  assert.deepEqual(getRepositoryIntegrationPresentation('customTool'), {
    key: 'customtool',
    label: 'customtool',
    tooltipKey: undefined,
  });
});
