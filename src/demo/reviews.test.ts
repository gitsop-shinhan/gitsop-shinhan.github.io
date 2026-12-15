import assert from 'node:assert/strict';
import test from 'node:test';
import { demoResponse } from './fixtures.ts';
import { projectTasks } from './projects.ts';
import { repositories } from './repositories.ts';
import { repositoryHistory, requests } from './reviews.ts';
import { commitParams, fileParams, jobParams, pipelineParams } from './static-params.ts';

function get(path: string, query = {}) {
  return JSON.parse(JSON.stringify(demoResponse('get', path, query))).result;
}

test('each MR has its own reachable commits, patches and source files', () => {
  const seen = new Set<number>();
  for (const repo of repositories) {
    const input = { params: { repoCode: repo.name } };
    const commits = new Set(commitParams(input).map(item => item.ref));
    const files = new Set(fileParams(input).map(item => item.filePath.join('/')));
    const history = repositoryHistory(repo.projectId);
    assert.equal(new Set(history.map(item => item.mrTitle)).size, repo.mrCount);
    const base = '/git/projects/' + repo.id;
    for (const mr of history) {
      assert.ok(!seen.has(mr.mrInfoSeq));
      assert.doesNotMatch(mr.mrDesc, /!\[.*?\]\(|<img\b/);
      seen.add(mr.mrInfoSeq);
      const path = base + '/merge/requests/' + mr.mrInfoSeq;
      const { MRdiff, MRdiffRef } = get(path + '/newdiff');
      const head = get(path + '/commits').commits[0];
      assert.equal(head.id, MRdiffRef.head_sha);
      assert.equal(MRdiff[0].inlineComments[0].reviewText.position.headSha, head.id);
      assert.ok(commits.has(head.id) && commits.has(head.short_id));
      assert.equal(get(base + '/repository/commits/' + head.short_id).commits.title, head.title);
      for (const patch of MRdiff) {
        assert.ok(files.has(patch.new_path));
        const content = demoResponse('get', base + '/repository/files/' + encodeURIComponent(patch.new_path), { ref: mr.sourceBranchNm });
        assert.ok(content);
        const folder = patch.new_path.split('/').slice(0, -1).join('/');
        for (const ref of [{ branchName: mr.sourceBranchNm }, { sha: head.id }, { sha: head.short_id }]) {
          const tree = get(base + '/repository/tree', { ...ref, path: folder });
          const file = tree.files.find((entry: { path: string }) => entry.path === patch.new_path);
          assert.equal(file?.type, 'blob', patch.new_path);
          assert.equal(get(base + '/repository/blobs/' + file.id + '/raw').file, content);
        }
        const lines = (patch.diff as string).trimEnd().split('\n').slice(1)
          .filter(line => !line.startsWith('-')).map(line => line.slice(1));
        assert.equal(lines.join('\n'), content);
        assert.ok(lines.filter(line => line.trim()).length >= 20, patch.new_path);
        for (const comment of patch.inlineComments) {
          if (comment.parentId) {
            assert.ok(patch.inlineComments.some((item: { id: number }) => item.id === comment.parentId));
          } else {
            const position = comment.reviewText.position;
            assert.equal(position.newPath, patch.new_path);
            assert.ok(String(content).split('\n')[position.newLine - 1]);
          }
        }
      }
    }
  }
});

test('the widget review shows a failed run and a successful retry on the same commit', () => {
  const head = get('/git/projects/101/merge/requests/101/commits').commits[0];
  const { pipeline } = get('/build/pipeline/101', { sha: head.id });
  assert.deepEqual(pipeline.map((item: { status: string }) => item.status), ['success', 'failed']);
  for (const run of pipeline) {
    const pipelineId = String(run.id);
    const { detail } = get('/gitlabrunner/build/pipeline/101/' + pipelineId);
    assert.equal(detail.triggeredBy, requests[0].mrRequesterNm);
    const job = detail.stages[1].jobs[0];
    assert.equal(job.status, run.status);
    assert.ok(jobParams({ params: { pipelineId } }).some(item => item.jobId === job.id));
    const { logs } = get('/gitlabrunner/build/pipeline/101/job/' + job.id);
    assert.match(logs, run.status === 'failed' ? /disconnected/ : /21 tests passed/);
  }
});

test('MR review counters and approvals agree with each chronological activity feed', () => {
  for (const mr of requests) {
    const path = '/git/merge/requests/' + mr.mrInfoSeq;
    const { activityList } = get('/user/activity', { mrinfoseq: mr.mrInfoSeq });
    const { mrApproveInfoVo } = get(path + '/approver');
    const query = { mrInfoSeq: mr.mergeRequestIid };
    const { mrReviewCnt } = get('/git/projects/merge/reviews/cnt', query);
    const { mrReviews } = get('/git/projects/merge/reviews', query);
    assert.equal(mrReviews.length, mrReviewCnt);
    assert.equal(mrReviews[0].mrInfoSeq, mr.mergeRequestIid);
    assert.equal(activityList[0].action, 'CREATED');
    assert.equal(activityList[0].object, 'MR');
    assert.equal(activityList.filter((item: { action: string }) => item.action === 'APPROVED').length, mrApproveInfoVo.process.processing);
    assert.equal(activityList.filter((item: { object: string }) => item.object.endsWith('COMMENT')).length, mrReviewCnt);
    let time = Date.parse(mr.requestDttm);
    for (const event of activityList) {
      assert.equal(event.mrInfoSeq, mr.mergeRequestIid);
      assert.equal(event.projectId, mr.prjId);
      assert.ok(Date.parse(event.createDttm) >= time);
      time = Date.parse(event.createDttm);
    }
  }
});

test('open MR branches and pipelines point at the same head, and tickets link back to the right MR', () => {
  for (const repo of repositories) {
    const routes = pipelineParams({ params: { repoCode: repo.name } });
    const base = '/git/projects/' + repo.id;
    const { branches } = get(base + '/repository/branches');
    for (const mr of repositoryHistory(repo.projectId)) {
      if (mr.pmsInfo) {
        const task = projectTasks(mr.pmsInfo.pmsId).find(item => item.taskId === mr.pmsInfo?.taskId);
        assert.equal(task?.mrInfoSeq, mr.mrInfoSeq);
        assert.equal(task?.milestoneId, mr.pmsInfo.milestoneId);
        assert.equal(task?.assigneeId, mr.mrRequesterId);
      }
      if (mr.mrStatus !== 'O') continue;
      const head = get(base + '/merge/requests/' + mr.mrInfoSeq + '/commits').commits[0];
      const branch = branches.find((item: { name: string }) => item.name === mr.sourceBranchNm);
      assert.equal(branch?.commit.id, head.id, mr.mrTitle);
      const [run] = get('/build/pipeline/' + repo.id, { sha: head.id }).pipeline;
      assert.equal(run.ref, mr.sourceBranchNm);
      assert.ok(routes.some(item => item.pipelineId === String(run.id)));
    }
  }
});
