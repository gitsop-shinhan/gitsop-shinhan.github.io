import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resolveMarkdownLinkHref,
  resolveMarkdownRepositoryAssetTarget,
} from './link-resolution.ts';

test('resolveMarkdownLinkHref appends the current branch to a relative markdown link', () => {
  const resolved = resolveMarkdownLinkHref({
    href: '../templated/search-staff.md',
    currentBranch: 'dev',
    currentFilePath: 'docs/template/search-address.md',
    basePath: '/og/gitlab/groups/dbs/mobile/dbs-mobile-web',
  });

  assert.equal(
    resolved,
    '/og/gitlab/groups/dbs/mobile/dbs-mobile-web/blob/docs/templated/search-staff.md?branch=dev',
  );
});

test('resolveMarkdownLinkHref preserves existing query params while appending branch', () => {
  const resolved = resolveMarkdownLinkHref({
    href: './search-staff.md?tab=preview',
    currentBranch: 'dev',
    currentFilePath: 'docs/template/search-address.md',
    basePath: '/og/gitlab/groups/dbs/mobile/dbs-mobile-web',
  });

  assert.equal(
    resolved,
    '/og/gitlab/groups/dbs/mobile/dbs-mobile-web/blob/docs/template/search-staff.md?tab=preview&branch=dev',
  );
});

test('resolveMarkdownLinkHref leaves anchor-only links unchanged', () => {
  const resolved = resolveMarkdownLinkHref({
    href: '#usage',
    currentBranch: 'dev',
    currentFilePath: 'docs/template/search-address.md',
    basePath: '/og/gitlab/groups/dbs/mobile/dbs-mobile-web',
  });

  assert.equal(resolved, '#usage');
});

test('resolveMarkdownLinkHref keeps an explicit branch query on the target link', () => {
  const resolved = resolveMarkdownLinkHref({
    href: '../templated/search-staff.md?branch=main',
    currentBranch: 'dev',
    currentFilePath: 'docs/template/search-address.md',
    basePath: '/og/gitlab/groups/dbs/mobile/dbs-mobile-web',
  });

  assert.equal(
    resolved,
    '/og/gitlab/groups/dbs/mobile/dbs-mobile-web/blob/docs/templated/search-staff.md?branch=main',
  );
});

test('resolveMarkdownLinkHref leaves root-relative links unchanged', () => {
  const resolved = resolveMarkdownLinkHref({
    href: '/help/docs',
    currentBranch: 'dev',
    currentFilePath: 'docs/template/search-address.md',
    basePath: '/og/gitlab/groups/dbs/mobile/dbs-mobile-web',
  });

  assert.equal(resolved, '/help/docs');
});

test('resolveMarkdownRepositoryAssetTarget resolves a relative image path with the current branch', () => {
  const resolved = resolveMarkdownRepositoryAssetTarget({
    href: '../images/architecture.png',
    currentBranch: 'dev',
    currentFilePath: 'docs/template/search-address.md',
  });

  assert.deepEqual(resolved, {
    filePath: 'docs/images/architecture.png',
    branchName: 'dev',
  });
});

test('resolveMarkdownRepositoryAssetTarget preserves current tag and sha when the target does not override revision params', () => {
  const resolved = resolveMarkdownRepositoryAssetTarget({
    href: './images/diagram.png',
    currentBranch: 'release',
    currentTag: 'v1.2.3',
    currentSha: 'abc123',
    currentFilePath: 'docs/template/search-address.md',
  });

  assert.deepEqual(resolved, {
    filePath: 'docs/template/images/diagram.png',
    branchName: 'release',
    tagName: 'v1.2.3',
    sha: 'abc123',
  });
});

test('resolveMarkdownRepositoryAssetTarget honors explicit target revision params instead of mixing current revision params', () => {
  const resolved = resolveMarkdownRepositoryAssetTarget({
    href: './images/diagram.png?branch=main',
    currentBranch: 'release',
    currentTag: 'v1.2.3',
    currentSha: 'abc123',
    currentFilePath: 'docs/template/search-address.md',
  });

  assert.deepEqual(resolved, {
    filePath: 'docs/template/images/diagram.png',
    branchName: 'main',
  });
});
