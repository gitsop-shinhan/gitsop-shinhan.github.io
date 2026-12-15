import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.tsx'),
  'utf8',
);

test('Changes tab tracks the selected file by a stable file key', () => {
  assert.match(source, /const getPreviewFileKey = \([\s\S]*Pick<MRDiffPreview, 'filename' \| 'newPath' \| 'oldPath'>[\s\S]*=> preview\.newPath \?\? preview\.oldPath \?\? preview\.filename;/);
  assert.match(source, /const \[selectedFileKey, setSelectedFileKey\] = useState/);
  assert.match(source, /previews\.map\(\(preview\) => \(\{ id: getPreviewFileKey\(preview\), path: preview\.filename \}\)\)/);
  assert.match(source, /previews\.find\(\(preview\) => getPreviewFileKey\(preview\) === selectedFileKey\)/);
});

test('Changes tab preserves the selected file while previews temporarily disappear', () => {
  assert.match(source, /if \(previews\.length === 0\) \{\s*return;\s*\}/);
  assert.doesNotMatch(source, /if \(previews\.length === 0\) \{[\s\S]*setSelectedFileId\(''\);/);
  assert.doesNotMatch(source, /if \(previews\.length === 0\) \{[\s\S]*setSelectedFileKey\(''\);/);
});
