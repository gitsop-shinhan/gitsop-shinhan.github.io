import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const newRoutePagePath = join(
  process.cwd(),
  'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(mr-create)/merge-requests/new/page.tsx',
);

const oldRoutePagePath = join(
  process.cwd(),
  'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/page.tsx',
);

const pageContentPath = join(
  process.cwd(),
  'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(mr-create)/merge-requests/new/_components/MergeRequestCreatePageContent.tsx',
);

const actionsPath = join(
  process.cwd(),
  'src/components/merge-requests/mr-create-screen/actions.ts',
);

const screenCssPath = join(
  process.cwd(),
  'src/components/merge-requests/mr-create-screen/mr-create-screen.module.css',
);

test('defines the MR create route outside the shared repository layout group', () => {
  assert.equal(existsSync(newRoutePagePath), true);
  assert.equal(existsSync(oldRoutePagePath), false);
});

test('renders the MR create page with a dedicated breadcrumb trail', () => {
  const pageContentSource = readFileSync(pageContentPath, 'utf8');

  assert.match(pageContentSource, /Breadcrumb/);
  assert.match(pageContentSource, /toAntdBreadcrumbItems/);
  assert.match(pageContentSource, /label:\s*repoCode/);
  assert.match(pageContentSource, /label:\s*'MR 생성'/);
});

test('wires the current MR create route to the general create type', () => {
  const pageContentSource = readFileSync(pageContentPath, 'utf8');
  const actionsSource = readFileSync(actionsPath, 'utf8');

  assert.match(pageContentSource, /import type \{ MRCreateLoadPayload, MRCreateType \} from '@\/components\/merge-requests\/mr-create-screen\/actions';/);
  assert.match(pageContentSource, /const mrCreateType: MRCreateType = 'general';/);
  assert.match(pageContentSource, /mrCreateType,/);
  assert.match(actionsSource, /export type MRCreateType = 'general' \| 'releaseTransfer';/);
  assert.match(actionsSource, /mrCreateType:\s*MRCreateType;/);
});

test('keeps the MR create screen shell transparent for standalone page layouts', () => {
  const cssSource = readFileSync(screenCssPath, 'utf8');
  const rootBlock = cssSource.match(/\.root\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(rootBlock, /background:\s*var\(--mr-create-page-bg\)/);
});
