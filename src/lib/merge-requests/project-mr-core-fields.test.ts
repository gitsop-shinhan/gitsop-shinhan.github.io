import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveProjectMrCoreField } from './project-mr-core-fields.ts';

test('resolveProjectMrCoreField preserves the base MR title when a project MR detail fallback is synthetic', () => {
  const title = resolveProjectMrCoreField({
    currentValue: '[Mock] PMS 연계 AAA 검증 MR',
    projectValue: '[Mock] Synthetic MR 9013',
  });

  assert.equal(title, '[Mock] PMS 연계 AAA 검증 MR');
});

test('resolveProjectMrCoreField accepts the project value when the base field is empty', () => {
  const title = resolveProjectMrCoreField({
    currentValue: '',
    projectValue: '[Mock] Synthetic MR 9013',
  });

  assert.equal(title, '[Mock] Synthetic MR 9013');
});

test('resolveProjectMrCoreField preserves the base branch when a project MR detail returns a fallback branch', () => {
  const branch = resolveProjectMrCoreField({
    currentValue: 'feature/pms-sync-aaa',
    projectValue: 'mock/request-9013',
  });

  assert.equal(branch, 'feature/pms-sync-aaa');
});

test('resolveProjectMrCoreField prefers the project field when it contains a non-synthetic latest value', () => {
  const title = resolveProjectMrCoreField({
    currentValue: '[Mock] PMS 연계 AAA 검증 MR',
    projectValue: '[Mock] PMS 연계 AAA 검증 MR v2',
  });

  assert.equal(title, '[Mock] PMS 연계 AAA 검증 MR v2');
});
