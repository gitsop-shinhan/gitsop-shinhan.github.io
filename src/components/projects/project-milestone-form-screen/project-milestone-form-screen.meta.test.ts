import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-form-screen/index.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-form-screen/project-milestone-form-screen.module.css',
  ),
  'utf8',
);

test('milestone form uses AntD Form labels instead of a custom FieldLabel helper', () => {
  assert.doesNotMatch(tsx, /type FieldLabelProps =/);
  assert.doesNotMatch(tsx, /function FieldLabel\(/);
  assert.doesNotMatch(tsx, /requiredMark=\{false\}/);
  assert.match(tsx, /label=\{t\('fields\.project'\)\}/);
  assert.match(tsx, /required=\{data\.showProjectRequiredMark \?\? true\}/);
  assert.match(tsx, /label=\{t\('fields\.name'\)\}/);
  assert.match(tsx, /label=\{t\('fields\.description'\)\}/);
  assert.match(tsx, /label=\{t\('fields\.tickets'\)\}/);
  assert.match(tsx, /label=\{t\('fields\.startDate'\)\}/);
  assert.match(tsx, /label=\{t\('fields\.endDate'\)\}/);
});

test('milestone form styles AntD label typography instead of a custom fieldLabel class', () => {
  assert.doesNotMatch(css, /\.fieldLabel\s*\{/);
  assert.doesNotMatch(css, /\.requiredMark\s*\{/);
  assert.match(css, /\.form\s*:global\(\.ant-form-item-label > label\)\s*\{/);
  assert.match(css, /\.form\s*:global\(\.ant-form-item-label > label\.ant-form-item-required::before\)\s*\{/);
});
