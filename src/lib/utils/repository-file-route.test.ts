import assert from 'node:assert/strict';
import test from 'node:test';
const {
  buildRepositoryBlobHref,
  buildRepositoryFilesHref,
  resolveRepositoryBlobRoute,
} = await import(new URL('./repository-file-route.ts', import.meta.url).href);

const COMMIT_SHA = '7bcac511668d124075790482f82e31114794a2c2';

test('buildRepositoryFilesHref opens the repository root for a selected commit snapshot', () => {
  assert.equal(
    buildRepositoryFilesHref({
      basePath: '/og/acme/groups/platform/-/platform-api',
      branchName: 'main',
      sha: COMMIT_SHA,
      queryString: '?branch=release%2F1.0.0&path=src%2Fapp&page=2&perPage=20&tag=v1.0.0&projectId=10&prjId=10',
    }),
    `/og/acme/groups/platform/-/platform-api?branch=main&sha=${COMMIT_SHA}`,
  );
});

test('buildRepositoryFilesHref removes sha when opening the plain branch root', () => {
  assert.equal(
    buildRepositoryFilesHref({
      basePath: '/og/acme/groups/platform/-/platform-api',
      branchName: 'develop',
      queryString: '?branch=main&sha=oldsha&path=src',
    }),
    '/og/acme/groups/platform/-/platform-api?branch=develop',
  );
});

test('buildRepositoryBlobHref avoids double-encoding percent-encoded korean file paths', () => {
  assert.equal(
    buildRepositoryBlobHref({
      basePath: '/og/acme/groups/platform/-/platform-api',
      branchName: 'main',
      filePath: 'docs/%ED%95%9C%EA%B8%80.md',
      queryString: '?branch=main',
    }),
    '/og/acme/groups/platform/-/platform-api/blob/docs/%ED%95%9C%EA%B8%80.md?branch=main',
  );
});

test('resolveRepositoryBlobRoute decodes percent-encoded korean path segments', () => {
  const route = resolveRepositoryBlobRoute({
    searchBranch: 'main',
    rawFilePathSegments: ['docs', '%ED%95%9C%EA%B8%80.md'],
  });

  assert.equal(route.branchName, 'main');
  assert.equal(route.filePath, 'docs/한글.md');
  assert.deepEqual(route.filePathSegments, ['docs', '한글.md']);
  assert.equal(route.isLegacyBranchPath, false);
});
