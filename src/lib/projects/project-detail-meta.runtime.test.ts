import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildProjectDetailMetaItems,
  resolveProjectDetailCreatedByName,
} from './project-detail-meta.ts';

const tCommon = (key, params) => {
  switch (key) {
    case 'relativeTime.justNow':
      return '방금 전';
    case 'relativeTime.minutesAgo':
      return `${params?.minutes ?? 0}분 전`;
    case 'relativeTime.hoursAgo':
      return `${params?.hours ?? 0}시간 전`;
    case 'relativeTime.daysAgo':
      return `${params?.days ?? 0}일 전`;
    case 'relativeTime.weeksAgo':
      return `${params?.weeks ?? 0}주 전`;
    case 'relativeTime.monthsAgo':
      return `${params?.months ?? 0}개월 전`;
    default:
      return key;
  }
};

const tDetail = (key, params) => {
  switch (key) {
    case 'metaCreated':
      return `${params?.time ?? ''} 생성`;
    case 'metaUpdated':
      return `${params?.time ?? ''} 마지막 업데이트`;
    default:
      return key;
  }
};

test('resolveProjectDetailCreatedByName prefers resolved creator name', () => {
  assert.equal(
    resolveProjectDetailCreatedByName({
      createdByUserId: 'creator.user',
      creatorUserName: '작성자 사용자',
    }),
    '작성자 사용자',
  );
});

test('resolveProjectDetailCreatedByName falls back to requester id when lookup fails', () => {
  assert.equal(
    resolveProjectDetailCreatedByName({
      createdByUserId: 'creator.user',
      creatorUserName: undefined,
    }),
    'creator.user',
  );
});

test('buildProjectDetailMetaItems places created by before relative timestamps', () => {
  const now = Date.now();
  const createdAt = new Date(now - (2 * 24 * 60 * 60 * 1000)).toISOString();
  const updatedAt = new Date(now - (23 * 60 * 60 * 1000)).toISOString();

  assert.deepEqual(
    buildProjectDetailMetaItems({
      createdByName: '김신한',
      createdAt,
      updatedAt,
      tCommon,
      tDetail,
    }),
    ['김신한', '2일 전 생성', '23시간 전 마지막 업데이트'],
  );
});

test('buildProjectDetailMetaItems keeps a placeholder creator slot when creator data is missing', () => {
  const now = Date.now();
  const createdAt = new Date(now - (2 * 24 * 60 * 60 * 1000)).toISOString();
  const updatedAt = new Date(now - (23 * 60 * 60 * 1000)).toISOString();

  assert.deepEqual(
    buildProjectDetailMetaItems({
      createdByName: undefined,
      createdAt,
      updatedAt,
      tCommon,
      tDetail,
    }),
    ['-', '2일 전 생성', '23시간 전 마지막 업데이트'],
  );
});

test('buildProjectDetailMetaItems passes relative times through the expected time placeholder', () => {
  const now = Date.now();
  const createdAt = new Date(now - (2 * 24 * 60 * 60 * 1000)).toISOString();
  const updatedAt = new Date(now - (23 * 60 * 60 * 1000)).toISOString();

  const strictDetailTranslator = (key, params) => {
    switch (key) {
      case 'metaCreated':
        return params?.time ? `${params.time} 생성` : 'repository.projectPage.milestoneDetail.metaCreated';
      case 'metaUpdated':
        return params?.time ? `${params.time} 마지막 업데이트` : 'repository.projectPage.milestoneDetail.metaUpdated';
      default:
        return key;
    }
  };

  assert.deepEqual(
    buildProjectDetailMetaItems({
      createdByName: '김신한',
      createdAt,
      updatedAt,
      tCommon,
      tDetail: strictDetailTranslator,
    }),
    ['김신한', '2일 전 생성', '23시간 전 마지막 업데이트'],
  );
});

test('buildProjectDetailMetaItems can target a date placeholder for project detail translations', () => {
  const now = Date.now();
  const createdAt = new Date(now - (2 * 24 * 60 * 60 * 1000)).toISOString();
  const updatedAt = new Date(now - (23 * 60 * 60 * 1000)).toISOString();

  const strictProjectDetailTranslator = (key, params) => {
    switch (key) {
      case 'metaCreated':
        return params?.date ? `${params.date} 생성` : 'repository.projectPage.detail.metaCreated';
      case 'metaUpdated':
        return params?.date ? `${params.date} 마지막 업데이트` : 'repository.projectPage.detail.metaUpdated';
      default:
        return key;
    }
  };

  assert.deepEqual(
    buildProjectDetailMetaItems({
      createdByName: '김신한',
      createdAt,
      updatedAt,
      tCommon,
      tDetail: strictProjectDetailTranslator,
      metaValueKey: 'date',
    }),
    ['김신한', '2일 전 생성', '23시간 전 마지막 업데이트'],
  );
});
