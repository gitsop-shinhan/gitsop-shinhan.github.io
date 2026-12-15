import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveRepositoryBlobRoute } from '../lib/utils/repository-file-route.ts';
import { demoResponse } from './fixtures.ts';
import { projects } from './projects.ts';
import { repositories } from './repositories.ts';
import { storiesFor } from './review-stories.ts';
import {
  buildParams, commitParams, fileParams, jobParams, mergeRequestParams, milestoneParams,
  pipelineParams, scanParams, securityParams, stageParams, taskParams, ticketParams,
} from './static-params.ts';

function result(path: string, query = {}) {
  return JSON.parse(JSON.stringify(demoResponse('get', path, query))).result;
}

test('all exported file URLs open from the tree, with or without a branch query', () => {
  for (const repo of repositories) {
    const base = `/git/projects/${repo.id}/repository/`;
    const params = { repoCode: repo.name };
    const paths = fileParams({ params }).map(item => item.filePath.join('/'));
    const tree = result(base + 'tree', { recursive: 'true' }).files;
    const files = tree.filter((item: {type: string}) => item.type === 'blob');
    assert.deepEqual(files.map((item: {path: string}) => item.path).sort(), paths.sort());
    for (const path of paths) {
      const parts = path.split('/');
      const route = resolveRepositoryBlobRoute({ rawFilePathSegments: parts });
      assert.equal(route.filePath, path);
      assert.equal(route.isLegacyBranchPath, false);
      for (const branchName of [route.branchName, repo.default_branch]) {
        let dir = '';
        for (const name of parts) {
          const entries = result(base + 'tree', { path: dir, branchName }).files;
          const file = entries.find((item: {name: string}) => item.name === name);
          assert.ok(file, repo.name + '/' + path);
          dir = file.path;
          if (dir !== path) {
            assert.equal(file.type, 'tree');
            continue;
          }
          assert.equal(file.type, 'blob');
          const raw = result(base + 'blobs/' + file.id + '/raw').file;
          assert.ok(raw.trim(), path);
          assert.equal(raw, demoResponse('get', base + 'files/' + encodeURIComponent(encodeURIComponent(path)) + '/raw', { branchName }));
        }
      }
    }
  }
});

test('commit, branch, tag and MR links resolve within their own repository', () => {
  for (const repo of repositories) {
    const base = `/git/projects/${repo.id}/repository/`;
    const params = { repoCode: repo.name };
    const refs = new Set(commitParams({ params }).map(item => item.ref));
    const paths = new Set(fileParams({ params }).map(item => item.filePath.join('/')));
    for (const ref of refs) {
      const { commits } = result(base + 'commits/' + ref);
      assert.ok(commits.id.startsWith(ref), repo.name + '/' + ref);
      const { diffList } = result(base + 'commits/' + ref + '/diff');
      assert.ok(diffList.length, ref);
      for (const diff of diffList) assert.ok(paths.has(diff.new_path), diff.new_path);
    }
    const { branches } = result(base + 'branches');
    assert.equal(branches[0]?.name, repo.default_branch);
    const { tags } = result(base + 'tags');
    for (const { commit } of [...branches, ...tags]) {
      assert.ok(refs.has(commit.id) && refs.has(commit.short_id));
    }
    for (const { mrId } of mergeRequestParams({ params })) {
      const { mrInfo } = result('/git/merge/requests/' + mrId);
      assert.equal(mrInfo.prjId, repo.projectId);
      assert.equal(mrInfo.mergeRequestIid, mrId);
      if (mrInfo.mrStatus === 'O') {
        const { mrStatus } = result('/git/project/' + repo.id + '/merge/requests/check', {
          sourceBranch: mrInfo.sourceBranchNm, targetBranch: mrInfo.targetBranchNm,
        });
        assert.equal(mrStatus.mrId, mrId);
        const { commits } = result(base + 'commits', { branchName: mrInfo.sourceBranchNm });
        const expected = result('/git/projects/' + repo.id + '/merge/requests/' + mrId + '/commits').commits;
        assert.deepEqual(commits.map((item: {id: string}) => item.id), expected.map((item: {id: string}) => item.id));
      }
    }
  }
});

test('all pipeline, job and security log routes have matching identifiers and data', () => {
  for (const repo of repositories) {
    const params = { repoCode: repo.name };
    const refs = new Set(commitParams({ params }).map(item => item.ref));
    const builds = new Set(buildParams({ params }).map(item => item.buildId));
    const security = '/mngt/sec/pipeline/' + repo.id + '/';
    for (const { pipelineId } of pipelineParams({ params })) {
      const runner = '/gitlabrunner/build/pipeline/' + repo.id + '/';
      const { detail } = result(runner + pipelineId);
      assert.equal(detail.id, pipelineId);
      assert.equal(detail.builds, undefined, 'a pipeline ID must not generate an extra job link');
      assert.ok(refs.has(detail.sha));
      assert.ok(builds.has(pipelineId));
      const jobs = jobParams({ params: { pipelineId } }).map(item => item.jobId);
      assert.deepEqual(detail.stages.flatMap((stage: {jobs: {id: string}[]}) => stage.jobs.map(job => job.id)), jobs);
      for (const jobId of jobs) {
        const { logs } = result(runner + 'job/' + jobId);
        assert.ok(logs.includes(detail.sha.slice(0, 8)));
      }
      const build = result(security + pipelineId).detail;
      for (const { stageId } of stageParams()) {
        const { log } = result(security + pipelineId + '/' + stageId);
        assert.equal(log.logList[0].nodeId, stageId);
        assert.ok(log.logList[0].text.includes(build.sha.slice(0, 8)));
      }
    }
  }
});

test('security list, MR scans and detail agree on branch, findings, scan type and build', () => {
  for (const repo of repositories) {
    const params = { repoCode: repo.name };
    const [{ secId }] = securityParams({ params });
    const scans = [
      ...scanParams().map(({ scanType }) => ({ vulnType: scanType, deployCode: undefined, branch: repo.default_branch })),
      ...storiesFor(repo).filter(story => story.scan).map(story => ({
        vulnType: 'sast', deployCode: String(story.id), branch: story.branch,
      })),
    ];
    for (const { vulnType, deployCode, branch } of scans) {
      const prjId = repo.projectId;
      const [row] = result('/mngt/sec', { prjId, vulnType, deployCode }).secList;
      assert.equal(String(row.id), secId);
      assert.equal(row.branchName, branch);
      const { secInfoData: detail } = result('/mngt/sec/' + secId, { prjId, vulnType, systemEnv: branch });
      assert.equal(detail.vulnType, vulnType);
      assert.equal(detail.branchName, branch);
      assert.deepEqual(detail.secInfoData.vulnDataSeverity, row.secInfoData.vulnDataSeverity);
      assert.equal(result('/mngt/sec/pipeline/' + prjId + '/' + detail.jenkinsId).detail.ref, branch);
    }
  }
});

test('every ticket and milestone route resolves in its owning project', () => {
  const all = (section: string) => projects.flatMap(({ pmsId }) =>
    JSON.parse(JSON.stringify(demoResponse('get', '/projects/' + pmsId + '/' + section))));
  const tasks = all('tasks');
  const milestones = all('milestones');
  assert.deepEqual(taskParams().map(item => item.taskId), tasks.map(item => String(item.taskId)));
  assert.deepEqual(ticketParams().map(item => item.ticketId), tasks.map(item => String(item.taskId)));
  assert.deepEqual(milestoneParams().map(item => item.milestoneId), milestones.map(item => String(item.milestoneId)));
  for (const task of tasks) {
    assert.deepEqual(demoResponse('get', '/projects/tasks/' + task.taskId), task);
    assert.deepEqual(demoResponse('get', `/projects/${task.pmsId}/tasks/${task.taskId}`), task);
    assert.ok(milestones.some(item => item.pmsId === task.pmsId && item.milestoneId === task.milestoneId));
  }
  for (const item of milestones) {
    assert.deepEqual(demoResponse('get', `/projects/${item.pmsId}/milestones/${item.milestoneId}`), item);
  }
});
