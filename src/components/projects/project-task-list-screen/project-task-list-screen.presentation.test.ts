import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getProjectTaskAvatarLabel,
  getProjectTaskPriorityTone,
  getProjectTaskProgressTone,
} from './project-task-list-screen.presentation.ts';

test('getProjectTaskPriorityTone keeps task priority tones stable', () => {
  assert.equal(getProjectTaskPriorityTone('high'), 'red');
  assert.equal(getProjectTaskPriorityTone('medium'), 'green');
  assert.equal(getProjectTaskPriorityTone('low'), 'blue');
});

test('getProjectTaskProgressTone keeps progress tones stable', () => {
  assert.equal(getProjectTaskProgressTone('completed'), 'darkneutral');
  assert.equal(getProjectTaskProgressTone('in_progress'), 'darkneutral');
  assert.equal(getProjectTaskProgressTone('not_started'), 'darkneutral');
});

test('getProjectTaskAvatarLabel extracts a safe avatar label', () => {
  assert.equal(getProjectTaskAvatarLabel('kim.minji'), 'K');
  assert.equal(getProjectTaskAvatarLabel(' 김민지 '), '김');
  assert.equal(getProjectTaskAvatarLabel('-'), '?');
  assert.equal(getProjectTaskAvatarLabel('   '), '?');
});
