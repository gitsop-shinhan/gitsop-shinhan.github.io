import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProjectDetailPath,
  buildProjectEditPath,
  parsePmsProjectRouteParam,
  resolvePmsProjectClientPageState,
} from './pms-project-route.ts';

test('parsePmsProjectRouteParam accepts positive integer route params only', () => {
  assert.equal(parsePmsProjectRouteParam('3'), 3);
  assert.equal(parsePmsProjectRouteParam('003'), 3);
  assert.equal(parsePmsProjectRouteParam(' 42 '), 42);
});

test('parsePmsProjectRouteParam rejects non-numeric project route params', () => {
  assert.equal(parsePmsProjectRouteParam('mobilecheckout'), undefined);
  assert.equal(parsePmsProjectRouteParam('PMS-3'), undefined);
  assert.equal(parsePmsProjectRouteParam('3.1'), undefined);
});

test('parsePmsProjectRouteParam rejects empty or non-positive route params', () => {
  assert.equal(parsePmsProjectRouteParam(''), undefined);
  assert.equal(parsePmsProjectRouteParam('   '), undefined);
  assert.equal(parsePmsProjectRouteParam('0'), undefined);
  assert.equal(parsePmsProjectRouteParam('-1'), undefined);
});

test('project detail and edit paths are built from pmsId', () => {
  assert.equal(buildProjectDetailPath('Gitlab', 3), '/og/Gitlab/projects/3');
  assert.equal(buildProjectEditPath('Gitlab', 3), '/og/Gitlab/projects/3/edit');
});

test('resolvePmsProjectClientPageState accepts a valid pms route before detail loads', () => {
  assert.deepEqual(resolvePmsProjectClientPageState({
    rawPmsId: '42',
  }), {
    pmsId: 42,
    canAccessPage: true,
    errorReason: undefined,
  });
});

test('resolvePmsProjectClientPageState marks invalid project routes as client-side errors', () => {
  assert.deepEqual(resolvePmsProjectClientPageState({
    rawPmsId: 'invalid-project',
  }), {
    pmsId: undefined,
    canAccessPage: false,
    errorReason: 'invalidRoute',
  });
});

test('resolvePmsProjectClientPageState blocks inaccessible requested project statuses on the client', () => {
  assert.deepEqual(resolvePmsProjectClientPageState({
    rawPmsId: '42',
    detailStatus: 'REJECTED',
  }), {
    pmsId: 42,
    canAccessPage: false,
    errorReason: 'inaccessibleProject',
  });
});

test('resolvePmsProjectClientPageState allows pending requested project statuses on the client', () => {
  assert.deepEqual(resolvePmsProjectClientPageState({
    rawPmsId: '42',
    detailStatus: 'PENDING',
  }), {
    pmsId: 42,
    canAccessPage: true,
    errorReason: undefined,
  });
});
