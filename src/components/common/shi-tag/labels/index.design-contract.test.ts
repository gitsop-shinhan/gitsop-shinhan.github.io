import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const labelsSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/labels/index.tsx'),
  'utf8',
);

const labelsStyleSource = readFileSync(
  join(process.cwd(), 'src/components/common/shi-tag/labels/index.module.css'),
  'utf8',
);

test('ShiTagLabel supports pipeline labels and keeps branch_single on neutral tone', () => {
  assert.match(labelsSource, /export type ShiTagLabelType = 'branch' \| 'commit' \| 'tag' \| 'branch_single' \| 'mr' \| 'pipeline' \| 'projectid';/);
  assert.match(labelsSource, /if \(type === 'pipeline'\) \{/);
  assert.match(labelsSource, /const branchPairTone = type === 'branch';/);
  assert.match(labelsSource, /type === 'projectid'/);
  assert.match(labelsSource, /const projectIdParts = type === 'projectid' \? parseProjectIdLabel\(safeValue\) : null;/);
  assert.match(labelsSource, /type === 'projectid'\s*\?\s*token\.colorTextTertiary/);
  assert.ok(labelsSource.includes("safeValue.match(/^(.*?)\\s+(#[^\\s]+)$/)"));
  assert.match(labelsStyleSource, /\.pipelinePrefix\s*\{/);
  assert.match(labelsStyleSource, /\.pipelineSuffix\s*\{/);
  assert.match(labelsStyleSource, /\.projectIdPrefix\s*\{/);
  assert.match(labelsStyleSource, /\.projectIdValue\s*\{/);
  assert.match(labelsStyleSource, /\.projectIdPrefix\s*\{[\s\S]*font-family:\s*var\(--font-family-code-stack\)\s*!important;/);
  assert.match(labelsStyleSource, /\.projectIdValue\s*\{[\s\S]*font-family:\s*var\(--font-family-code-stack\)\s*!important;/);
  assert.match(labelsStyleSource, /\.labelButton:hover \.projectIdValue\s*\{/);
});

test('ShiTagLabel branch styles fit content with a capped max width', () => {
  assert.match(labelsStyleSource, /\.labelBranch\s*\{[\s\S]*width:\s*fit-content;/);
  assert.match(labelsStyleSource, /\.labelBranch\s*\{[\s\S]*max-width:\s*min\(100%, 202px\);/);
  assert.match(labelsStyleSource, /\.pairItem\s*\{[\s\S]*flex:\s*0\s+1\s+auto;/);
  assert.match(labelsStyleSource, /\.pairItem\s*\{[\s\S]*width:\s*auto;/);
  assert.match(labelsStyleSource, /\.pairItem\s*\{[\s\S]*max-width:\s*min\(100%, 202px\);/);
  assert.match(labelsStyleSource, /\.pairArrow\s*\{[\s\S]*font-size:\s*var\(--shi-tag-pair-arrow-size,\s*10px\);/);
});

test('ShiTagLabel applies blue2 and blue6 only to branch pair tone', () => {
  assert.match(labelsSource, /const extendedToken = token as typeof token & \{\s*blue2\?: string;\s*blue6\?: string;\s*\};/s);
  assert.match(labelsSource, /'--shi-tag-bg': branchPairTone\s*\?\s*\(extendedToken\.blue2 \?\? token\.colorPrimaryBg\)/);
  assert.match(labelsSource, /'--shi-tag-color': branchPairTone\s*\?\s*\(extendedToken\.blue6 \?\? token\.colorPrimaryText\)/);
  assert.match(labelsSource, /'--shi-tag-icon-color': branchPairTone[\s\S]*\(extendedToken\.blue6 \?\? token\.colorPrimaryText\)/);
  assert.match(labelsSource, /const neutralTone = type === 'commit'[\s\S]*\|\|\s*type === 'branch_single'/);
  assert.match(labelsSource, /'--shi-tag-bg': branchPairTone[\s\S]*:\s*token\.colorFill,/);
  assert.match(labelsSource, /'--shi-tag-color': branchPairTone[\s\S]*:\s*token\.colorTextSecondary,/);
  assert.match(labelsSource, /'--shi-tag-icon-size': type === 'branch_single' \? '12px'/);
});
