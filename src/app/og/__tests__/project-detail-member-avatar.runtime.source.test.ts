import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const runtimeSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/[pmsId]/_components/project-detail.runtime.ts',
  ),
  'utf8',
);

test('project detail member runtime resolves avatarSrc from mgnt user profiles', () => {
  assert.match(
    runtimeSource,
    /import \{ resolveAvatarUrlFromProfileValue \} from ['"]@\/lib\/utils\/user-profile-avatar['"];/,
  );
  assert.match(
    runtimeSource,
    /avatarSrc:\s*resolveAvatarUrlFromProfileValue\(memberDetail\?\.userProfiles\),/,
  );
});
