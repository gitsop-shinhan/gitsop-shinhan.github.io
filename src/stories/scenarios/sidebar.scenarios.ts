export type SidebarStoryScenario = {
  initialCollapsed: boolean;
  contentTitle: string;
  navigation: {
    pathname: string;
    segments: Record<string, string>;
  };
};

export const sidebarScenarios: {
  happyPath: SidebarStoryScenario;
  emptyResult: SidebarStoryScenario;
  error: SidebarStoryScenario;
} = {
  happyPath: {
    initialCollapsed: false,
    contentTitle: '대시보드',
    navigation: {
      pathname: '/og/Gitlab/dashboard',
      segments: {
        organizationCode: 'Gitlab',
      },
    },
  },
  emptyResult: {
    initialCollapsed: true,
    contentTitle: '프로젝트 / 티켓 목록',
    navigation: {
      pathname: '/og/Gitlab/projects/tasks',
      segments: {
        organizationCode: 'Gitlab',
      },
    },
  },
  error: {
    initialCollapsed: false,
    contentTitle: '보안 / Opensource',
    navigation: {
      pathname: '/og/Gitlab/securities/opensource',
      segments: {
        organizationCode: 'Gitlab',
      },
    },
  },
};
