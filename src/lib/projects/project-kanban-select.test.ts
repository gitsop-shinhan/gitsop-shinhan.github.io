import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildProjectSelectOptions,
  resolveProjectSelectValue,
} from './project-kanban-select.ts';

test('buildProjectSelectOptions returns only runtime project rows', () => {
  const options = buildProjectSelectOptions([
    {
      pmsId: 7,
      pmsName: 'annual-billing-migration',
      pmsCode: 'ANNUAL-BILLING-MIGRATION',
    },
    {
      pmsId: 8,
      pmsName: 'authhardening',
      pmsCode: 'authhardening',
    },
  ]);

  assert.deepEqual(options, [
    {
      key: '7',
      label: 'annual-billing-migration (ANNUAL-BILLING-MIGRATION)',
    },
    {
      key: '8',
      label: 'authhardening',
    },
  ]);
});

test('resolveProjectSelectValue keeps placeholder mode for the no-project sentinel', () => {
  assert.equal(resolveProjectSelectValue('__none__'), undefined);
  assert.equal(resolveProjectSelectValue(''), undefined);
  assert.equal(resolveProjectSelectValue('7'), '7');
});
