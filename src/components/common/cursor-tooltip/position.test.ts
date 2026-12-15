import assert from 'node:assert/strict';
import test from 'node:test';
import { positionTooltip } from './position.ts';

test('the card follows the pointer with a 20px gap on the right', () => {
  assert.deepEqual(positionTooltip(420, 305, 500, 151, 1321, 900, 'pointer'), { left: 440, top: 285 });
  assert.deepEqual(positionTooltip(510, 315, 500, 151, 1321, 900), { left: 530, top: 295 });
});

test('plain and titled tooltips share the same top edge below the pointer', () => {
  for (const y of [14, 32, 50]) {
    const search = positionTooltip(640, y, 246, 68, 1920, 1080, 'text');
    assert.equal(search.left, 517);
    assert.equal(search.top - (y + 9), 20);
    const quickLinks = positionTooltip(1300, y, 500, 123, 1920, 1080, 'pointer');
    assert.equal(quickLinks.top, search.top);
    assert.equal(positionTooltip(1880, y, 500, 151, 1920, 1080, 'default').top, search.top);
  }
});

test('above the cursor only the I-beam extends past the hotspot', () => {
  const above = (cursor: string) => positionTooltip(1290, 850, 422, 68, 1321, 900, cursor).top + 68;
  assert.equal(850 - above('pointer'), 20);
  assert.equal(850 - 9 - above('text'), 20);
});

test('keyboard focus needs no cursor compensation', () => {
  assert.deepEqual(positionTooltip(1300, 32, 500, 123, 1920, 1080), { left: 1050, top: 52 });
});

test('the tooltip stays on the right until it crosses either 40px vertical margin', () => {
  const place = (y: number) => positionTooltip(600, y, 422, 68, 1920, 720);
  assert.deepEqual(place(59), { left: 389, top: 79 });
  assert.deepEqual(place(60), { left: 620, top: 40 });
  assert.deepEqual(place(632), { left: 620, top: 612 });
  assert.deepEqual(place(633), { left: 389, top: 545 });
});

test('short windows relax the margins without covering the pointer', () => {
  assert.deepEqual(positionTooltip(360, 45, 500, 151, 720, 235), { left: 110, top: 65 });
  assert.deepEqual(positionTooltip(125, 110, 500, 151, 720, 235), { left: 145, top: 76 });
});

test('when space runs out on the right, prefer below, then above', () => {
  assert.deepEqual(positionTooltip(960, 32, 500, 123, 1321, 900), { left: 710, top: 52 });
  for (const y of [850, 890, 899]) {
    const above = positionTooltip(1290, y, 422, 68, 1321, 900);
    assert.equal(above.left, 891);
    assert.equal(y - (above.top + 68), 20);
  }
});

test('all four tooltip sizes stay inside the viewport at its corners', () => {
  for (const [width, height] of [[246, 68], [422, 68], [500, 123], [500, 151]]) {
    for (const x of [0, 1319]) {
      for (const y of [0, 899]) {
        const { left, top } = positionTooltip(x, y, width, height, 1320, 900);
        assert.ok(left >= 8 && left + width <= 1312);
        assert.ok(top >= 8 && top + height <= 892);
      }
    }
  }
});
