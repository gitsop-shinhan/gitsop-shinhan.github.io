import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const criteriaBuilderSource = readFileSync(
  join(process.cwd(), 'src/components/common/criteria-search-builder/index.tsx'),
  'utf8',
);

const criteriaBuilderCss = readFileSync(
  join(process.cwd(), 'src/components/common/criteria-search-builder/criteria-search-builder.module.css'),
  'utf8',
);

const projectListSearchBuilderSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-list-screen/project-list-search-builder.tsx'),
  'utf8',
);

const projectTaskSearchBuilderSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-task-list-screen/project-task-list-search-builder.tsx'),
  'utf8',
);

test('project search builders opt into the admin search field variant', () => {
  assert.doesNotMatch(criteriaBuilderSource, /variant\?: 'default' \| 'admin'/);
  assert.doesNotMatch(projectListSearchBuilderSource, /variant='admin'/);
  assert.doesNotMatch(projectTaskSearchBuilderSource, /variant='admin'/);
});

test('criteria search builder exposes admin-styled input and search button classes', () => {
  const rootBlock = criteriaBuilderCss.match(/\.root\s*\{[^}]+\}/)?.[0] ?? '';
  const controlBlock = criteriaBuilderCss.match(/\.control\s*\{[^}]+\}/)?.[0] ?? '';
  const searchButtonBlock = criteriaBuilderCss.match(/\.searchButton\s*\{[^}]+\}/)?.[0] ?? '';
  const searchButtonAntdBlock = criteriaBuilderCss.match(/\.searchButton:global\(\.ant-btn\)\s*\{[^}]+\}/)?.[0] ?? '';
  const searchButtonLineBlock = criteriaBuilderCss.match(/\.searchButton:global\(\.ant-btn\)::before\s*\{[^}]+\}/)?.[0] ?? '';
  const searchButtonIconBlock = criteriaBuilderCss.match(
    /\.searchButton\s*:global\(\.ant-btn-icon\),\s*\.searchButton\s*:global\(\.anticon\)\s*\{[^}]+\}/,
  )?.[0] ?? '';

  assert.match(rootBlock, /width:\s*360px;/);
  assert.match(controlBlock, /padding:\s*0 0 0 var\(--criteria-search-padding-inline\);/);
  assert.match(searchButtonBlock, /position:\s*relative;/);
  assert.match(searchButtonBlock, /border-radius:/);
  assert.match(searchButtonLineBlock, /width:\s*1px;/);
  assert.match(searchButtonLineBlock, /left:\s*0;/);
  assert.match(searchButtonLineBlock, /background:\s*var\(--criteria-search-button-border\);/);
  assert.match(searchButtonAntdBlock, /display:\s*inline-flex;/);
  assert.match(searchButtonAntdBlock, /align-items:\s*center;/);
  assert.match(searchButtonIconBlock, /line-height:\s*1;/);
  assert.doesNotMatch(criteriaBuilderCss, /#d7dde6|#ffffff|#5f8dff|#a4afbf|#8c98aa|#0d121a/);
  assert.doesNotMatch(criteriaBuilderCss, /rgba\(95,\s*141,\s*255,\s*0\.12\)|rgba\(0,\s*0,\s*0,\s*0\.06\)/);
});
