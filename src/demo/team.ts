import { JURY_ID } from './login.ts';
import { date } from './common.ts';

export const DEMO_ORGANIZATION = 'Gitlab';
export const DASHBOARD_PATH = `/og/${DEMO_ORGANIZATION}/dashboard`;

export const members = ['Minji Cho', 'Soojung Kim', 'Junho Hong', 'Haeun Kang', 'Youngjae Choi', 'Jinhyuk Lee'].map((name, index) => {
  const userId = String(100001 + index);
  return {
    id: userId, userId, username: index === 0 ? JURY_ID : userId, name, userNm: name,
    userRoleCode: ['PJM1', 'PJL1'][index] ?? 'DEV1',
    userRoleCodeNm: ['PM', 'PL'][index] ?? 'Developer',
    companyNm: 'GitSOP', deptNm: index < 3 ? 'Platform Engineering' : 'Mobile Services',
    positionNm: index < 2 ? 'Team Lead' : 'Manager', gitType: DEMO_ORGANIZATION,
    userProfiles: '', state: 'active', createDttm: date(90 + index), updateDttm: date(index, 15),
  };
});

export const currentUser = members[0];
