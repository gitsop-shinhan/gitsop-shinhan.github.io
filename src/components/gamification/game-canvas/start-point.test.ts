import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  resolveGameCanvasStartPointByDate,
  resolveGameCanvasStartPointByQuarter,
} = require('./start-point.ts');

const startPoints = {
  Q1: { x: 10, y: 11 },
  Q2: { x: 20, y: 21 },
  Q3: { x: 30, y: 31 },
  Q4: { x: 40, y: 41 },
};

test('resolveGameCanvasStartPointByDate selects the Q1 start point for a first-quarter date', () => {
  assert.deepEqual(
    resolveGameCanvasStartPointByDate(startPoints, new Date(2026, 0, 15, 9, 0, 0, 0)),
    { x: 10, y: 11 },
  );
});

test('resolveGameCanvasStartPointByDate selects the matching local quarter start point', () => {
  assert.deepEqual(
    resolveGameCanvasStartPointByDate(startPoints, new Date(2026, 4, 1, 0, 0, 0, 0)),
    { x: 20, y: 21 },
  );
  assert.deepEqual(
    resolveGameCanvasStartPointByDate(startPoints, new Date(2026, 7, 1, 0, 0, 0, 0)),
    { x: 30, y: 31 },
  );
  assert.deepEqual(
    resolveGameCanvasStartPointByDate(startPoints, new Date(2026, 10, 1, 0, 0, 0, 0)),
    { x: 40, y: 41 },
  );
});

test('resolveGameCanvasStartPointByDate throws when the matching quarter start point is missing', () => {
  assert.throws(
    () => resolveGameCanvasStartPointByDate({
      Q1: { x: 10, y: 11 },
    }, new Date(2026, 9, 1, 0, 0, 0, 0)),
    /Missing start point for quarter Q4/,
  );
});

test('resolveGameCanvasStartPointByQuarter selects the exact quarter start point', () => {
  assert.deepEqual(resolveGameCanvasStartPointByQuarter(startPoints, 1), { x: 10, y: 11 });
  assert.deepEqual(resolveGameCanvasStartPointByQuarter(startPoints, 2), { x: 20, y: 21 });
  assert.deepEqual(resolveGameCanvasStartPointByQuarter(startPoints, 3), { x: 30, y: 31 });
  assert.deepEqual(resolveGameCanvasStartPointByQuarter(startPoints, 4), { x: 40, y: 41 });
});
