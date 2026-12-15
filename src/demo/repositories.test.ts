import assert from 'node:assert/strict';
import test from 'node:test';
import { getApiClient } from './client.ts';
import { defaultFavorites, recentRepositories, repositories, searchRepositories } from './repositories.ts';

test('the catalog lists each repository once and matches across pages and namespaces', () => {
  const all = searchRepositories('');
  assert.equal(all.length, repositories.length);
  assert.equal(new Set(all.map(repo => repo.id)).size, all.length);
  assert.equal(new Set(all.map(repo => repo.name)).size, all.length);
  assert.ok(all.findIndex(repo => repo.name === 'mobile-web') >= 10);
  assert.deepEqual(searchRepositories(' MOBILE ').map(repo => repo.name),
    all.filter(repo => repo.name.includes('mobile')).map(repo => repo.name));
  assert.equal(searchRepositories('SH')[0]?.name, 'sh-open-api');
  assert.equal(searchRepositories('-').length, all.length);
  assert.equal(searchRepositories('platform').length, 0);
  assert.equal(searchRepositories('missing-name').length, 0);
  assert.ok([...defaultFavorites, ...recentRepositories].every(repo => all.includes(repo)));
  const created = searchRepositories('', 'created');
  assert.ok(created.every((repo, i) => i === 0 || created[i - 1].created_at >= repo.created_at));
  assert.equal(searchRepositories('')[0].name, 'gitsop-frontend');
});

test('favorite entries link directly to repositories and support local star changes', async () => {
  const client = getApiClient();
  const favorites = async () => (await client.request<{result: {data: {projectId: string; gitPrjNm: string}[]}}>({
    method: 'GET', url: '/user/favorites',
  })).data.result.data;
  const before = await favorites();
  const repo = repositories.find(item => !defaultFavorites.includes(item))!;
  await client.request({ method: 'POST', url: '/user/favorites', data: { projectId: repo.projectId } });
  try {
    const added = (await favorites()).find(item => item.projectId === repo.projectId);
    assert.equal(added?.gitPrjNm, repo.path_with_namespace);
  } finally {
    await client.request({ method: 'DELETE', url: '/user/favorites/' + repo.projectId });
  }
  assert.deepEqual(await favorites(), before);
});

test('each repository row has a matching branch list, review history and review links', async () => {
  const client = getApiClient();
  for (const repo of repositories) {
    const base = '/git/projects/' + repo.id;
    const branches = await client.request<{result: {branches: unknown[]}}>({
      method: 'GET', url: base + '/repository/branches',
    });
    assert.equal(branches.data.result.branches.length, repo.branchCnt);
    const history = await client.request<{result: {mrHistList: {mrInfoSeq: number}[]}}>({
      method: 'GET', url: base + '/merge/requests/hist',
    });
    const rows = history.data.result.mrHistList;
    assert.equal(rows.length, repo.mrCount);
    const detail = await client.request<{result: {mrInfo: {prjId: string}}}>({
      method: 'GET', url: '/git/merge/requests/' + rows[0].mrInfoSeq,
    });
    assert.equal(detail.data.result.mrInfo.prjId, repo.projectId);
  }
});
