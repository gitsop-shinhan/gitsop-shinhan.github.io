import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const helperSource = readFileSync(
  join(process.cwd(), 'src/components/common/breadcrumb/index.ts'),
  'utf8',
);

const solBreadcrumbSource = readFileSync(
  join(process.cwd(), 'src/components/common/sol-breadcrumb/index.tsx'),
  'utf8',
);

test('breadcrumb helper maps label/href/onClick with href priority', () => {
  assert.match(helperSource, /const title = createElement/);
  assert.match(helperSource, /const breadcrumbLabelStyle:\s*CSSProperties\s*=\s*\{/);
  assert.match(helperSource, /maxWidth:\s*300,/);
  assert.match(helperSource, /textOverflow:\s*'ellipsis',/);
  assert.match(helperSource, /whiteSpace:\s*'nowrap',/);
  assert.match(helperSource, /\{\s*style:\s*\{\s*\.\.\.breadcrumbLabelStyle,\s*cursor:\s*onClick\s*\?\s*'pointer'\s*:\s*'inherit'\s*\}\s*\}/);
  assert.match(helperSource, /href:\s*item\.href/);
  assert.match(helperSource, /const onClick = item\.href \? undefined : item\.onClick;/);
  assert.match(helperSource, /onClick:\s*onClick \? \(\) => onClick\(\) : undefined/);
});

test('sol breadcrumb stays as compatibility wrapper backed by helper', () => {
  assert.match(solBreadcrumbSource, /toAntdBreadcrumbItems/);
  assert.match(solBreadcrumbSource, /export type SolBreadcrumbItem = BreadcrumbItemInput;/);
});
