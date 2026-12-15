import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  resolveDirectionFromKeyboardInput,
  resolveSelectFromKeyboardInput,
} = require('./input.ts');

test('resolveDirectionFromKeyboardInput prefers physical key codes for wasd movement', () => {
  assert.equal(resolveDirectionFromKeyboardInput({ key: 'ㅈ', code: 'KeyW' }), 'up');
  assert.equal(resolveDirectionFromKeyboardInput({ key: 'ㅁ', code: 'KeyA' }), 'left');
  assert.equal(resolveDirectionFromKeyboardInput({ key: 'ㄴ', code: 'KeyS' }), 'down');
  assert.equal(resolveDirectionFromKeyboardInput({ key: 'ㅇ', code: 'KeyD' }), 'right');
});

test('resolveDirectionFromKeyboardInput still accepts arrow keys', () => {
  assert.equal(resolveDirectionFromKeyboardInput({ key: 'ArrowUp', code: 'ArrowUp' }), 'up');
  assert.equal(resolveDirectionFromKeyboardInput({ key: 'ArrowRight', code: 'ArrowRight' }), 'right');
});

test('resolveSelectFromKeyboardInput accepts enter and physical space key', () => {
  assert.equal(resolveSelectFromKeyboardInput({ key: 'Enter', code: 'Enter' }), true);
  assert.equal(resolveSelectFromKeyboardInput({ key: ' ', code: 'Space' }), true);
  assert.equal(resolveSelectFromKeyboardInput({ key: 'ㄴ', code: 'KeyS' }), false);
});
