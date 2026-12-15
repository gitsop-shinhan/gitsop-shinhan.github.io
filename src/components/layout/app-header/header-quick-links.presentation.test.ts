import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildHeaderQuickLinkEnvironmentButtons,
  getHeaderQuickLinkInitials,
} from './header-quick-links.presentation.ts';

test('buildHeaderQuickLinkEnvironmentButtons always returns 운영 and 개발 in that order', () => {
  const result = buildHeaderQuickLinkEnvironmentButtons({
    prodUrl: 'https://prod.nexus.example.com',
  });

  assert.deepEqual(result, [
    {
      key: 'prod',
      label: '운영',
      url: 'https://prod.nexus.example.com',
      disabled: false,
    },
    {
      key: 'dev',
      label: '개발',
      url: undefined,
      disabled: true,
    },
  ]);
});

test('buildHeaderQuickLinkEnvironmentButtons disables all actions when the widget is unavailable', () => {
  const result = buildHeaderQuickLinkEnvironmentButtons(
    {
      prodUrl: 'https://prod.nexus.example.com',
      devUrl: 'https://dev.nexus.example.com',
    },
    undefined,
    true,
  );

  assert.ok(result.every((button) => button.disabled));
});

test('getHeaderQuickLinkInitials falls back to the first two visible characters', () => {
  assert.equal(getHeaderQuickLinkInitials('Nexus'), 'NE');
  assert.equal(getHeaderQuickLinkInitials('AI Review'), 'AR');
  assert.equal(getHeaderQuickLinkInitials('  깃옵  '), '깃옵');
  assert.equal(getHeaderQuickLinkInitials(''), '?');
});
