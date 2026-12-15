import assert from 'node:assert/strict';
import test from 'node:test';
import { buildProjectCreateProjectMemberOptions } from './project-create-request.runtime.ts';
import { resolveAvatarUrlFromProfileValue } from '@/lib/utils/user-profile-avatar';

test('buildProjectCreateProjectMemberOptions converts searched user profiles into avatarSrc values', () => {
  const result = buildProjectCreateProjectMemberOptions({
    memberSearchKeyword: '김민지',
    prefilledProjectMemberOptions: [
      {
        value: 'existing.user',
        label: '기존 사용자',
        avatarSrc: 'https://example.com/existing.png',
      },
    ],
    searchedProjectMemberOptions: [
      {
        value: 'kim.minji',
        label: '김민지',
        userNm: '김민지',
        userProfiles: 'mattermost.user.001',
      },
    ],
  });

  assert.deepEqual(result, [
    {
      value: 'existing.user',
      label: '기존 사용자',
      avatarSrc: 'https://example.com/existing.png',
    },
    {
      value: 'kim.minji',
      label: '김민지',
      userNm: '김민지',
      avatarSrc: resolveAvatarUrlFromProfileValue('mattermost.user.001'),
    },
  ]);
});
