import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('shows the edit button only for the requester when the detail screen is not already editing', () => {
  assert.match(
    mrDetailScreenSource,
    /<div className=\{styles\.metaActions\}>[\s\S]*\{!isEditing && isRequesterCurrentUser \? \([\s\S]*<Button[\s\S]*onClick=\{handleStartEdit\}[\s\S]*\{t\('detail\.editDescription'\)\}/,
  );
  assert.match(
    mrDetailScreenSource,
    /\{!isEditing && isRequesterCurrentUser \? \([\s\S]*<Button[\s\S]*<\/Button>[\s\S]*<Popover/,
  );
});
