import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveSecurityExecutionDeployCode } from './security-summary.ts';

test('resolveSecurityExecutionDeployCode returns bankCode text', () => {
  assert.equal(resolveSecurityExecutionDeployCode('ABCD1234'), 'ABCD1234');
});

test('resolveSecurityExecutionDeployCode falls back to dash when bankCode is empty', () => {
  assert.equal(resolveSecurityExecutionDeployCode(''), '-');
});
