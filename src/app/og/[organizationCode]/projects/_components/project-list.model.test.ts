import assert from 'node:assert/strict';
import test from 'node:test';
import type { PmsProjectItem } from '@/services/pms-api';
import {
  buildAllProjectRows,
  buildRequestedProjectRows,
} from './project-list.model.ts';

const createProjectItem = (overrides: Partial<PmsProjectItem> = {}): PmsProjectItem => {
  return {
    pmsId: 101,
    pmsName: '결제 서비스 고도화',
    pmsCode: 'PAY-CORE',
    title: '결제 서비스 고도화',
    content: '',
    reason: undefined,
    description: '',
    startDate: '-',
    endDate: '-',
    status: 'APPROVED',
    linkedPms: false,
    useMattermost: false,
    mattermostTeamId: undefined,
    templateId: undefined,
    createdAt: '2026-03-28T10:00:00.000Z',
    updatedAt: undefined,
    requesterId: undefined,
    ...overrides,
  };
};

test('buildAllProjectRows keeps project code when pmsCode duplicates pmsName', () => {
  const rows = buildAllProjectRows([
    createProjectItem({
      pmsId: 77,
      pmsName: '통합 인증 체계',
      pmsCode: '통합 인증 체계',
      title: '통합 인증 체계',
    }),
  ], Date.now());

  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.projectId, '통합 인증 체계');
  assert.equal(rows[0]?.projectName, '통합 인증 체계');
});

test('buildAllProjectRows uses title as project name when name duplicates code', () => {
  const rows = buildAllProjectRows([
    createProjectItem({
      pmsId: 88,
      pmsName: '배치 운영 자동화',
      pmsCode: '배치 운영 자동화',
      title: 'BATCH-OPS-88',
    }),
  ], Date.now());

  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.projectId, '배치 운영 자동화');
  assert.equal(rows[0]?.projectName, 'BATCH-OPS-88');
});

test('buildRequestedProjectRows applies the same duplicate code handling', () => {
  const rows = buildRequestedProjectRows(
    [
      createProjectItem({
        pmsId: 203,
        pmsName: '온보딩 개선',
        pmsCode: '온보딩 개선',
        title: '온보딩 개선',
        status: 'APPROVED',
      }),
    ],
    Date.now(),
    (key: string) => key,
    (key: string) => key,
  );

  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.projectId, '온보딩 개선');
  assert.equal(rows[0]?.projectName, '온보딩 개선');
});

test('buildRequestedProjectRows uses title as project name when name duplicates code', () => {
  const rows = buildRequestedProjectRows(
    [
      createProjectItem({
        pmsId: 305,
        pmsName: '정산 배치 통합',
        pmsCode: '정산 배치 통합',
        title: 'BILLING-BATCH-305',
        status: 'PENDING',
      }),
    ],
    Date.now(),
    (key: string) => key,
    (key: string) => key,
  );

  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.projectId, '정산 배치 통합');
  assert.equal(rows[0]?.projectName, 'BILLING-BATCH-305');
});
