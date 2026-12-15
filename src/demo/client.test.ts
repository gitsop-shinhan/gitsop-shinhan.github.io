import assert from 'node:assert/strict';
import test from 'node:test';
import { getApiClient } from './client.ts';
import { JURY_ID, matchesJuryAccount } from './login.ts';

test('local requests preserve query filters and never dispatch HTTP', async () => {
  const client = getApiClient();
  const { data } = await client.request<{ result: { projects: { name: string }[] } }>({
    method: 'GET', url: '/git/projects/name', params: { projectNm: 'design-system' },
  });
  assert.deepEqual(data.result.projects.map(project => project.name), ['design-system']);
  await assert.rejects(client.request({ method: 'GET', url: '/unknown' }), /Missing demo fixture/);
});

test('the jury login rejects blank, incorrect and non-exact credentials', async () => {
  assert.equal(await matchesJuryAccount('', ''), false);
  assert.equal(await matchesJuryAccount(JURY_ID, 'wrong'), false);
  assert.equal(await matchesJuryAccount('IF_JURY', 'wrong'), false);
  assert.equal(await matchesJuryAccount('100001', 'demo'), false);
});
