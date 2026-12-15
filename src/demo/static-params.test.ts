import assert from 'node:assert/strict';
import test from 'node:test';
import { demoResponse } from './fixtures.ts';
import { projects } from './projects.ts';
import { repositories } from './repositories.ts';
import {
  commitParams, fileParams, groupParams, mergeRequestParams, milestoneParams,
  pipelineParams, repositoryParams, taskParams, ticketParams,
} from './static-params.ts';

test('static project routes cover the IDs returned by every project', () => {
  const tasks = new Set(taskParams().map(item => item.taskId));
  const milestones = new Set(milestoneParams().map(item => item.milestoneId));
  assert.deepEqual(ticketParams().map(item => item.ticketId), [...tasks]);
  for (const { pmsId } of projects) {
    const prefix = '/projects/' + pmsId;
    const tickets = demoResponse('get', prefix + '/tasks');
    const phases = demoResponse('get', prefix + '/milestones');
    assert.ok(Array.isArray(tickets) && tickets.length > 0);
    assert.ok(Array.isArray(phases) && phases.length > 0);
    for (const item of tickets) assert.ok(tasks.has(String(item.taskId)));
    for (const item of phases) assert.ok(milestones.has(String(item.milestoneId)));
  }
});

test('every listed repository has static routes for its files, commits, pipelines and reviews', () => {
  const routes = repositoryParams();
  assert.deepEqual(groupParams().find(path => path.mainCode === '_'), { mainCode: '_', subCode: '_' });
  for (const repo of repositories) {
    const params = routes.find(item => item.repoCode === repo.name);
    assert.ok(params);
    assert.equal([params.mainCode, params.subCode, params.repoCode].join('/'), repo.path_with_namespace);
    const files = fileParams({ params });
    assert.ok(files.some(item => item.filePath.join('/') === 'README.md'));
    const refs = commitParams({ params });
    assert.ok(refs.length >= repo.commitCnt);
    assert.ok(pipelineParams({ params }).length > 0);
    assert.equal(mergeRequestParams({ params }).length, repo.mrCount);
  }
});
