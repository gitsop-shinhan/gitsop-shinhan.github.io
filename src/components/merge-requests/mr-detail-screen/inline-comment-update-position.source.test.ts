import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const actionsSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/actions.ts'),
  'utf8',
);

const actionImplSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

const changesTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.tsx'),
  'utf8',
);

test('mr detail comment updates preserve existing review positions in the update payload', () => {
  assert.match(actionsSource, /export type MRDetailCommentUpdatePayload = \{[\s\S]*position\?: ReviewPosition;/);
  assert.match(screenSource, /setActiveReviewEdit\(\{[\s\S]*position: review\.reviewText\?\.position,/);
  assert.match(screenSource, /await actions\.onUpdateComment\(\{[\s\S]*position: activeReviewEdit\.position,/);
  assert.match(actionImplSource, /body:\s*\{[\s\S]*comment,[\s\S]*position: payload\.position/);
});

test('changes tab forwards inline comment positions when editing existing diff comments', () => {
  assert.match(changesTabSource, /position\?: ReviewPosition;/);
  assert.match(changesTabSource, /position: comment\?\.position,/);
  assert.match(changesTabSource, /position: activeFileComment\.position,/);
  assert.match(changesTabSource, /position: activeLineComposer\.position,/);
});
