import assert from 'node:assert/strict';
import test from 'node:test';
import { demoResponse } from './fixtures.ts';
import { frontendId, type frontendFiles } from './frontend-repository.ts';

const base = '/git/projects/' + frontendId + '/repository/';
function get(path: string, query = {}) {
  return JSON.parse(JSON.stringify(demoResponse('get', base + path, query))).result;
}

test('Files shows the design system root, with a distinct commit for each entry', () => {
  const root: typeof frontendFiles = get('tree').files;
  assert.deepEqual(root.map(file => file.name), ['src', 'public', 'styles', 'examples', 'docs', 'figma', 'tests', 'README.md']);
  assert.equal(new Set(root.map(file => file.blame.commitVo.id)).size, root.length);
  for (const entry of root) {
    const { id, title } = entry.blame.commitVo;
    assert.equal(get('commits/' + id).commits.title, title);
    assert.equal(get('commits', { path: entry.path }).commits[0].id, id);
    assert.equal(get('commits/' + id + '/diff').diffList[0].new_path.split('/')[0], entry.name);
  }
});

test('every folder opens and every file has the same content by path and blob ID', () => {
  const files: typeof frontendFiles = get('tree', { recursive: 'true' }).files;
  for (const file of files) {
    if (file.type === 'tree') {
      assert.ok(get('tree', { path: file.path }).files.length > 0);
    } else {
      const raw = demoResponse('get', base + 'files/' + encodeURIComponent(file.path) + '/raw');
      assert.ok(typeof raw === 'string' && raw.trim());
      assert.equal(get('blobs/' + file.id + '/raw').file, raw);
    }
  }
});

test('the default branch, tag and successful pipeline share the latest example commit', () => {
  const dev = get('branches').branches[0];
  assert.equal(dev.name, 'dev');
  assert.equal(dev.def, true);
  assert.equal(dev.commit.short_id, 'e7a2d4c');
  assert.equal(get('tags').tags[0].target, dev.commit.id);
  const { pipeline } = JSON.parse(JSON.stringify(demoResponse('get', '/build/pipeline/' + frontendId))).result;
  assert.equal(pipeline[0].sha, dev.commit.id);
  assert.equal(pipeline[0].status, 'success');
});
