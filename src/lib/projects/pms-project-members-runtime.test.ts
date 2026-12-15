import assert from 'node:assert/strict';
import test from 'node:test';
import { buildProjectDetailMemberItems } from '../../app/og/[organizationCode]/projects/[pmsId]/_components/project-detail.runtime.ts';
import { buildProjectEditSelectedMembers } from '../../app/og/[organizationCode]/projects/[pmsId]/edit/_components/project-edit.runtime.ts';
import type { MgntUserDetail } from '../../services/mgnt-user-api.ts';
import { resolveAvatarUrlFromProfileValue } from '../utils/user-profile-avatar.ts';

const memberDetails: MgntUserDetail[] = [
  {
    lookupUserId: 'kim.minji',
    userId: '19102143',
    userNm: '김민지',
    userProfiles: 'mattermost.user.001',
  },
];

test('buildProjectEditSelectedMembers renders only members resolved from user detail API', () => {
  const members = [
    {
      pmsId: 7,
      userId: 'kim.minji',
      role: 'OWNER',
    },
    {
      pmsId: 7,
      userId: 'missing.user',
      role: 'MEMBER',
    },
  ];

  const result = buildProjectEditSelectedMembers(members, memberDetails);

  assert.deepEqual(result, [
    {
      value: 'kim.minji',
      label: '김민지',
      secondaryLabel: '19102143',
      avatarSrc: resolveAvatarUrlFromProfileValue('mattermost.user.001'),
    },
  ]);
});

test('buildProjectDetailMemberItems omits unresolved members and exposes resolved user detail', () => {
  const result = buildProjectDetailMemberItems([
    {
      pmsId: 7,
      userId: 'kim.minji',
      role: 'OWNER',
    },
    {
      pmsId: 7,
      userId: 'missing.user',
      role: 'MEMBER',
    },
  ], memberDetails);

  assert.equal(result[0]?.name, '김민지');
  assert.equal(result[0]?.userId, '19102143');
  assert.equal(result.length, 1);
});
