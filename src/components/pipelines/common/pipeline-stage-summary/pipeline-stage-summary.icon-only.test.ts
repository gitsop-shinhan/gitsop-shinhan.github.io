import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const stageSummarySource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/common/pipeline-stage-summary/index.tsx'),
  'utf8',
);

const pipelineStatusSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/common/pipeline-status/index.tsx'),
  'utf8',
);

test('pipeline stage summary renders stage states with the pipeline status tag icon-only variant', () => {
  assert.match(stageSummarySource, /PipelineStatusTag/);
  assert.match(stageSummarySource, /<PipelineStatusTag[\s\S]*iconOnly/);
  assert.doesNotMatch(stageSummarySource, /<PipelineStatusIcon/);
});

test('pipeline stage summary tooltip resolves stage status labels through translations instead of a removed local map', () => {
  assert.match(stageSummarySource, /const tStatus = useTranslations\('pipeline\.common\.status'\);/);
  assert.match(stageSummarySource, /pipelineStatusI18nKeyMap/);
  assert.match(stageSummarySource, /toPipelineStatusI18nKey/);
  assert.match(stageSummarySource, /tStatus\(toPipelineStatusI18nKey\(stage\.status\)\)/);
  assert.doesNotMatch(stageSummarySource, /statusLabelMap/);
});

test('pipeline status tag supports an iconOnly variant without the label span', () => {
  assert.match(pipelineStatusSource, /ShiIconProgressCircleFilledSvg/);
  assert.match(pipelineStatusSource, /ShiIconCheckCircleFilledSvg/);
  assert.match(pipelineStatusSource, /ShiIconPauseCircleFilledSvg/);
  assert.match(pipelineStatusSource, /ShiIconCloseCircleFilledSvg/);
  assert.match(pipelineStatusSource, /ShiIconStopCircleFilledSvg/);
  assert.match(pipelineStatusSource, /ShiIconSettingCircleFilledSvg/);
  assert.match(pipelineStatusSource, /iconOnly\?: boolean;/);
  assert.match(pipelineStatusSource, /if \(iconOnly\)/);
  assert.match(pipelineStatusSource, /styles\.iconOnly/);
  assert.match(pipelineStatusSource, /<span/);
  assert.match(stageSummarySource, /hoverable=\{false\}/);
  assert.doesNotMatch(
    pipelineStatusSource.match(/if \(iconOnly\)[\s\S]*?return \([\s\S]*?\);/)?.[0] ?? '',
    /styles\.tagLabel/,
  );
});
