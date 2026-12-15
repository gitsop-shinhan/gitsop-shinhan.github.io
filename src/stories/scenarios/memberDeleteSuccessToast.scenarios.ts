import type { MemberDeleteSuccessToastProps } from '@/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/members/_components/MemberDeleteSuccessToast';

export const memberDeleteSuccessToastScenarios: Record<string, MemberDeleteSuccessToastProps> = {
  happyPath: {
    memberName: '김신한',
    groupName: 'CHB',
  },
  emptyResult: {
    memberName: '',
    groupName: '',
  },
  error: {
    memberName: '프로젝트 관리자 권한을 가진 아주 긴 이름의 멤버',
    groupName: 'LPF 협업지원 운영',
  },
};
