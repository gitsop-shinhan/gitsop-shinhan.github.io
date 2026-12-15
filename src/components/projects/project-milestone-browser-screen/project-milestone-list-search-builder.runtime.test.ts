import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyMilestoneListSearchValue,
  buildMilestoneListSearchOptions,
  getLastMilestoneListSearchField,
  removeMilestoneListSearchField,
} from './project-milestone-list-search-builder.runtime.ts';

test('buildMilestoneListSearchOptions keeps both field options available for single-filter replacement', () => {
  const result = buildMilestoneListSearchOptions({
    criteria: {
      milestoneName: '인증',
    },
    fieldLabels: {
      milestoneName: '마일스톤 이름',
      milestoneId: '마일스톤 ID',
    },
    keyword: '',
    pendingField: undefined,
    suggestions: {
      milestoneIds: ['ML-101', 'ML-102'],
      milestoneNames: ['인증 고도화', '배치 개선'],
    },
  });

  assert.deepEqual(result, [
    {
      kind: 'field',
      label: '마일스톤 이름',
      value: 'milestoneName',
    },
    {
      kind: 'field',
      label: '마일스톤 ID',
      value: 'milestoneId',
    },
  ]);
});

test('buildMilestoneListSearchOptions returns suggestion options for the pending field', () => {
  const result = buildMilestoneListSearchOptions({
    criteria: {},
    fieldLabels: {
      milestoneName: '마일스톤 이름',
      milestoneId: '마일스톤 ID',
    },
    keyword: '102',
    pendingField: 'milestoneId',
    suggestions: {
      milestoneIds: ['ML-101', 'ML-102', 'ML-201'],
      milestoneNames: ['인증 고도화', '배치 개선'],
    },
  });

  assert.deepEqual(result, [
    {
      kind: 'value',
      label: 'ML-102',
      value: 'ML-102',
    },
  ]);
});

test('applyMilestoneListSearchValue replaces the existing field so only one search is active', () => {
  assert.deepEqual(
    applyMilestoneListSearchValue(
      {
        milestoneName: '인증',
      },
      'milestoneId',
      '  ML-102  ',
    ),
    {
      milestoneId: 'ML-102',
    },
  );
});

test('getLastMilestoneListSearchField and removeMilestoneListSearchField track token removal order', () => {
  const criteria = {
    milestoneId: 'ML-102',
    milestoneName: '인증',
  };

  assert.equal(getLastMilestoneListSearchField(criteria), 'milestoneId');
  assert.deepEqual(removeMilestoneListSearchField(criteria, 'milestoneId'), {
    milestoneName: '인증',
  });
});
