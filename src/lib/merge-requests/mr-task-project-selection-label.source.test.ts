import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('MR create preserves the selected project label while moving from project to ticket step', () => {
  assert.match(mrCreateScreenSource, /const \[selectedTaskProjectOption, setSelectedTaskProjectOption\] = useState<TaskSelectOption \| undefined>\(undefined\);/);
  assert.match(mrCreateScreenSource, /setSelectedTaskProjectOption\(undefined\);/);
  assert.match(
    mrCreateScreenSource,
    /if \(option\.kind === 'project' && typeof option\.projectId === 'number'\) \{[\s\S]*setSelectedTaskProjectOption\(\{[\s\S]*value:\s*`project:\$\{String\(option\.projectId\)\}`,[\s\S]*label:\s*String\(selectedValueLabel \?\? option\.label \?\? `project:\$\{String\(option\.projectId\)\}`\),/,
  );
  assert.match(
    mrCreateScreenSource,
    /\[\s*\.\.\.\(selectedTaskProjectOption \? \[selectedTaskProjectOption\] : \[\]\),[\s\S]*\.\.\.taskProjectOptions,[\s\S]*\]\.map\(\(option\) => \[option\.value, option\.label\] as const\)/,
  );
});

test('MR detail preserves the selected project label while moving from project to ticket step', () => {
  assert.match(mrDetailScreenSource, /const \[selectedTaskProjectOption, setSelectedTaskProjectOption\] = useState<TaskSelectOption \| undefined>\(undefined\);/);
  assert.match(mrDetailScreenSource, /setSelectedTaskProjectOption\(undefined\);/);
  assert.match(
    mrDetailScreenSource,
    /if \(option\.kind === 'project' && typeof option\.projectId === 'number'\) \{[\s\S]*setSelectedTaskProjectOption\(\{[\s\S]*value:\s*`project:\$\{String\(option\.projectId\)\}`,[\s\S]*label:\s*String\(selectedValueLabel \?\? option\.label \?\? `project:\$\{String\(option\.projectId\)\}`\),/,
  );
  assert.match(
    mrDetailScreenSource,
    /\[\s*\.\.\.\(selectedTaskProjectOption \? \[selectedTaskProjectOption\] : \[\]\),[\s\S]*\.\.\.taskProjectOptions,[\s\S]*\]\.map\(\(option\) => \[String\(option\.value\), option\.label\] as const\)/,
  );
});
