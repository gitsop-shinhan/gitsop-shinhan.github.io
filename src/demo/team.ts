import { JURY_ID } from './login.ts';
import { date } from './common.ts';
import {
  PROJECT_ROLE_DEV, PROJECT_ROLE_LABEL_BY_CODE, PROJECT_ROLE_PL, PROJECT_ROLE_PM, type ProjectRoleCode,
} from '../lib/constants/auth.ts';

export const DEMO_ORGANIZATION = 'Gitlab';
export const DASHBOARD_PATH = `/og/${DEMO_ORGANIZATION}/dashboard`;

const team: [string, ProjectRoleCode][] = [
  ['Emma Clarke', PROJECT_ROLE_PM],
  ['Maya Brooks', PROJECT_ROLE_PL],
  ['Lucas Silva', PROJECT_ROLE_DEV],
  ['Priya Shah', PROJECT_ROLE_DEV],
  ['Mateo Ruiz', PROJECT_ROLE_DEV],
  ['Felix Weber', PROJECT_ROLE_DEV],
  ['Jonas Becker', PROJECT_ROLE_DEV],
  ['Lena Hoffmann', PROJECT_ROLE_DEV],
  ['Yuna Kim', PROJECT_ROLE_DEV],
];

export const members = team.map(([name, userRoleCode], index) => {
  const userId = String(100001 + index);
  return {
    id: userId, userId, username: index === 0 ? JURY_ID : userId, name, userNm: name,
    userRoleCode, userRoleCodeNm: PROJECT_ROLE_LABEL_BY_CODE[userRoleCode],
    companyNm: 'GitSOP', deptNm: index < 3 ? 'Platform Engineering' : 'Mobile Services',
    positionNm: index < 2 ? 'Team Lead' : 'Manager', gitType: DEMO_ORGANIZATION,
    userProfiles: `/assets/images/team/${userId}.webp`, state: 'active', createDttm: date(90 + index), updateDttm: date(index, 15),
  };
});

export const currentUser = members[0];
