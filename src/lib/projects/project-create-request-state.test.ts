import assert from 'node:assert/strict';
import test from 'node:test';
import {
  tryLockProjectCreateSubmit,
  createEmptyProjectCreateAutofill,
  normalizeProjectCreateRequestIdInput,
  resolveProjectCreateRequestIdFeedback,
  resolveProjectIdVerificationState,
  shouldLockProjectCreateLinkedFields,
} from './project-create-request-state.ts';

test('createEmptyProjectCreateAutofill clears every auto-filled project field', () => {
  assert.deepEqual(createEmptyProjectCreateAutofill(), {
    projectName: '',
    projectStartDate: null,
    projectEndDate: null,
    projectId: '',
  });
});

test('shouldLockProjectCreateLinkedFields only locks when an ITBPI project is selected', () => {
  assert.equal(shouldLockProjectCreateLinkedFields(undefined), false);
  assert.equal(shouldLockProjectCreateLinkedFields(''), false);
  assert.equal(shouldLockProjectCreateLinkedFields('   '), false);
  assert.equal(shouldLockProjectCreateLinkedFields('ITBPI-001'), true);
});

test('normalizeProjectCreateRequestIdInput keeps only valid project code characters', () => {
  assert.equal(normalizeProjectCreateRequestIdInput('g2026_12@ab'), 'G202612AB');
});

test('resolveProjectIdVerificationState marks available project IDs as checked', () => {
  assert.deepEqual(resolveProjectIdVerificationState({
    projectId: 'itbpi-001',
    result: {
      available: true,
      normalizedProjectId: 'ITBPI-001',
      message: '사용 가능한 프로젝트 ID입니다.',
    },
    fallbackSuccessMessage: '성공',
    fallbackFailedMessage: '실패',
  }), {
    projectId: 'ITBPI-001',
    checkedProjectId: 'ITBPI-001',
    isProjectIdAvailable: true,
    feedback: {
      tone: 'success',
      message: '사용 가능한 프로젝트 ID입니다.',
    },
  });
});

test('resolveProjectIdVerificationState clears checked state when the project ID is duplicated', () => {
  assert.deepEqual(resolveProjectIdVerificationState({
    projectId: 'itbpi-001',
    result: {
      available: false,
      normalizedProjectId: 'ITBPI-001',
      message: '동일한 ID가 존재합니다.',
    },
    fallbackSuccessMessage: '성공',
    fallbackFailedMessage: '실패',
  }), {
    projectId: 'ITBPI-001',
    checkedProjectId: '',
    isProjectIdAvailable: false,
    feedback: {
      tone: 'warning',
      message: '동일한 ID가 존재합니다.',
    },
  });
});

test('resolveProjectCreateRequestIdFeedback asks the user to generate an ID before anything is filled', () => {
  assert.deepEqual(resolveProjectCreateRequestIdFeedback({
    projectId: '',
    isVerified: false,
    isChecking: false,
    feedback: null,
    messages: {
      generateProjectIdNeeded: '자동 생성을 선택해 주세요.',
      checkProjectIdNeeded: '중복 확인 버튼을 선택해 주세요.',
      checkProjectIdChecking: '중복 확인 중입니다.',
      checkProjectIdSuccess: '사용 가능한 프로젝트 ID입니다.',
    },
  }), {
    tone: 'warning',
    message: '자동 생성을 선택해 주세요.',
  });
});

test('resolveProjectCreateRequestIdFeedback keeps generated IDs in unchecked state until duplicate check runs', () => {
  assert.deepEqual(resolveProjectCreateRequestIdFeedback({
    projectId: 'G2026-1234-56',
    isVerified: false,
    isChecking: false,
    feedback: null,
    messages: {
      generateProjectIdNeeded: '자동 생성을 선택해 주세요.',
      checkProjectIdNeeded: '중복 확인 버튼을 선택해 주세요.',
      checkProjectIdChecking: '중복 확인 중입니다.',
      checkProjectIdSuccess: '사용 가능한 프로젝트 ID입니다.',
    },
  }), {
    tone: 'warning',
    message: '중복 확인 버튼을 선택해 주세요.',
  });
});

test('resolveProjectCreateRequestIdFeedback preserves the in-flight check message while duplicate check is loading', () => {
  assert.deepEqual(resolveProjectCreateRequestIdFeedback({
    projectId: 'G2026-1234-56',
    isVerified: false,
    isChecking: true,
    feedback: null,
    messages: {
      generateProjectIdNeeded: '자동 생성을 선택해 주세요.',
      checkProjectIdNeeded: '중복 확인 버튼을 선택해 주세요.',
      checkProjectIdChecking: '중복 확인 중입니다.',
      checkProjectIdSuccess: '사용 가능한 프로젝트 ID입니다.',
    },
  }), {
    tone: 'warning',
    message: '중복 확인 중입니다.',
  });
});

test('tryLockProjectCreateSubmit acquires the lock on the first submit attempt', () => {
  const submitLockRef = { current: false };

  assert.equal(tryLockProjectCreateSubmit(submitLockRef), true);
  assert.equal(submitLockRef.current, true);
});

test('tryLockProjectCreateSubmit blocks repeated submit attempts while locked', () => {
  const submitLockRef = { current: true };

  assert.equal(tryLockProjectCreateSubmit(submitLockRef), false);
  assert.equal(submitLockRef.current, true);
});
