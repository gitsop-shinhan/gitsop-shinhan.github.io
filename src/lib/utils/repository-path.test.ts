import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRepositoryBasePath,
  buildRepositoryDisplayLabel,
  isRepositorySubCodePlaceholder,
  NO_SUBGROUP_ROUTE_SEGMENT,
  normalizeRepositorySubCode,
  parseRepositoryNamespacePath,
} from './repository-path';

test('buildRepositoryBasePath uses placeholder segment for root-group repositories', () => {
  assert.equal(
    buildRepositoryBasePath({
      organizationCode: 'acme',
      mainCode: 'platform',
      subCode: '',
      repoCode: 'platform-api',
    }),
    '/og/acme/groups/platform/-/platform-api',
  );
});

test('buildRepositoryBasePath preserves subgroup segment for subgroup repositories', () => {
  assert.equal(
    buildRepositoryBasePath({
      organizationCode: 'acme',
      mainCode: 'platform',
      subCode: 'backend',
      repoCode: 'platform-backend-api',
    }),
    '/og/acme/groups/platform/backend/platform-backend-api',
  );
});

test('parseRepositoryNamespacePath normalizes root-group namespace to placeholder subCode', () => {
  assert.deepEqual(
    parseRepositoryNamespacePath('platform/platform-api'),
    {
      mainCode: 'platform',
      subCode: NO_SUBGROUP_ROUTE_SEGMENT,
      repoCode: 'platform-api',
    },
  );
});

test('parseRepositoryNamespacePath keeps subgroup namespace segment', () => {
  assert.deepEqual(
    parseRepositoryNamespacePath('platform/backend/platform-backend-api'),
    {
      mainCode: 'platform',
      subCode: 'backend',
      repoCode: 'platform-backend-api',
    },
  );
});

test('buildRepositoryDisplayLabel omits placeholder subgroup segment', () => {
  assert.equal(
    buildRepositoryDisplayLabel({
      mainCode: 'platform',
      subCode: NO_SUBGROUP_ROUTE_SEGMENT,
      repoCode: 'platform-api',
    }),
    'platform/platform-api',
  );
});

test('repository subgroup normalization treats blank and underscore as placeholders', () => {
  assert.equal(normalizeRepositorySubCode(''), NO_SUBGROUP_ROUTE_SEGMENT);
  assert.equal(normalizeRepositorySubCode('_'), NO_SUBGROUP_ROUTE_SEGMENT);
  assert.equal(isRepositorySubCodePlaceholder('_'), true);
  assert.equal(isRepositorySubCodePlaceholder('backend'), false);
});
