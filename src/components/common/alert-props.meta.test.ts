import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const ROOT_DIRECTORIES = [
  join(process.cwd(), 'src/app'),
  join(process.cwd(), 'src/components'),
];

const ALERT_MESSAGE_PATTERN = /<Alert[\s\S]{0,220}?message=/m;

const collectSourceFiles = (directoryPath: string): string[] => {
  return readdirSync(directoryPath).flatMap((entryName) => {
    const entryPath = join(directoryPath, entryName);
    const entryStat = statSync(entryPath);

    if (entryStat.isDirectory()) {
      return collectSourceFiles(entryPath);
    }

    return /\.(ts|tsx)$/.test(entryName) ? [entryPath] : [];
  });
};

test('Alert components use title instead of deprecated message prop', () => {
  const matchedFiles = ROOT_DIRECTORIES
    .flatMap(collectSourceFiles)
    .filter((filePath) => !filePath.endsWith('alert-props.meta.test.ts'))
    .filter((filePath) => ALERT_MESSAGE_PATTERN.test(readFileSync(filePath, 'utf8')));

  assert.deepEqual(matchedFiles, []);
});
