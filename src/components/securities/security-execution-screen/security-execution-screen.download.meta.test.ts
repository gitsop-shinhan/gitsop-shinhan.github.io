import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/securities/security-execution-screen/security-execution-screen.tsx'),
  'utf8',
);

test('security execution screen places the download action before the comment action in the title row', () => {
  assert.match(screenSource, /import \{ DownloadOutlined,\s*FormOutlined \} from '@ant-design\/icons';/);
  assert.match(
    screenSource,
    /<div className=\{styles\.titleActions\}>[\s\S]*<Button[\s\S]*icon=\{<DownloadOutlined \/>\}[\s\S]*\{t\('export'\)\}[\s\S]*<Button[\s\S]*icon=\{<FormOutlined \/>\}[\s\S]*\{commentActionLabel\}/s,
  );
});

test('security execution screen disables download while data is loading', () => {
  assert.match(screenSource, /const isDownloadDisabled = Boolean\(data\.isLoading \|\| data\.isLoadingMore\);/);
  assert.match(screenSource, /disabled=\{isDownloadDisabled\}/);
});

test('security execution screen releases infinite-scroll lock after load more finishes', () => {
  assert.match(
    screenSource,
    /lockRef\.current = true;[\s\S]*void Promise\.resolve\(actions\.onLoadMore\(\)\)[\s\S]*\.finally\(\(\) => \{[\s\S]*lockRef\.current = false;[\s\S]*\}\);/,
  );
});
