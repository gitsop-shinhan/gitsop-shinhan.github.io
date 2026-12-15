import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const layoutSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.tsx',
  ),
  'utf8',
);

const layoutCssSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.module.css',
  ),
  'utf8',
);

test('renders a clickable Git Project ID badge and removes the repo name copy button', () => {
  assert.match(layoutSource, /import \{ ShiTagLabel \} from '@\/components\/common\/shi-tag\/labels';/);
  assert.match(layoutSource, /const projectIdLabel = projectId > 0 \? `Git Project ID: \$\{projectId\}` : 'Git Project ID: -';/);
  assert.match(layoutSource, /const handleProjectIdCopy = useCallback\(async \(\) => \{/);
  assert.match(layoutSource, /const ok = await copyToClipboard\(String\(projectId\)\);/);
  assert.match(layoutSource, /message\.success\(tRepo\('projectIdCopied'\)\);/);
  assert.match(layoutSource, /<ShiTagLabel[\s\S]*type='projectid'[\s\S]*value=\{projectIdLabel\}[\s\S]*showIcon=\{false\}[\s\S]*onClick=\{projectId > 0 \? handleProjectIdCopy : undefined\}/s);
  assert.doesNotMatch(layoutSource, /CopyOutlined/);
  assert.doesNotMatch(layoutSource, /className=\{styles\.copyBtn\}/);
  assert.doesNotMatch(layoutCssSource, /\.copyBtn\s*\{/);
});
