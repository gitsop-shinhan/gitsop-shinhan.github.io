import type { ProjectMilestoneBrowserScreenActions } from '@/components/projects/project-milestone-browser-screen/actions';
import {
  mockProjectMilestoneBrowserDetailPanelData,
  mockProjectMilestoneBrowserScreenData,
  mockProjectMilestoneBrowserTicketDetailPanelData,
} from '@/components/projects/project-milestone-browser-screen/fixture';
import type { ProjectMilestoneBrowserScreenData } from '@/components/projects/project-milestone-browser-screen/types';
import { buildMilestoneTimelineHeader } from '@/lib/projects/milestone-timeline-header';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectMilestoneBrowserScreenActions = {
  onSelectProject: async () => {},
  onCreateMilestone: async () => {},
  onChangeViewMode: async () => {},
  onChangeTimelineStatus: async () => {},
  onChangeTimelineScale: async () => {},
  onResetTimeline: async () => {},
  onShiftTimeline: async () => {},
  onExtendTimelineWindow: async () => {},
  onJumpTimelineToDate: async () => {},
  onSearchTimeline: async () => {},
  onSearchList: async () => {},
  onChangeListStatusFilters: async () => {},
  onOpenMilestonePage: async () => {},
  onSelectMilestone: async () => {},
  onSelectTicket: async () => {},
  onCloseMilestonePanel: async () => {},
  onCloseTicketPanel: async () => {},
  onEditMilestone: async () => {},
  onSubmitMilestonePanelEdit: async () => {},
  onEditTicket: async () => {},
  onSubmitTicketPanelEdit: async () => {},
  onQuickUpdateMilestoneDetailTicket: async () => {},
  onAddTicketPanelComment: async () => {},
  onDeleteTicketPanel: async () => {},
  onMoveTimelineMilestone: async () => {},
  onMoveTimelineTicket: async () => {},
  onLoadMore: async () => {},
  onExportCsv: async () => {},
};

const storyReferenceDate = new Date(2026, 2, 30);
const quarterTimelineHeader = buildMilestoneTimelineHeader('quarter', storyReferenceDate, storyReferenceDate);
const yearTimelineHeader = buildMilestoneTimelineHeader('year', storyReferenceDate, storyReferenceDate);

export const projectMilestoneBrowserScenarios = {
  happyPath: {
    data: mockProjectMilestoneBrowserScreenData,
    actions: baseActions,
  },
  listView: {
    data: {
      ...mockProjectMilestoneBrowserScreenData,
      selectedViewMode: 'list',
    } satisfies ProjectMilestoneBrowserScreenData,
    actions: baseActions,
  },
  detailPanelOpen: {
    data: {
      ...mockProjectMilestoneBrowserScreenData,
      detailPanel: mockProjectMilestoneBrowserDetailPanelData,
    } satisfies ProjectMilestoneBrowserScreenData,
    actions: baseActions,
  },
  ticketDetailOpen: {
    data: {
      ...mockProjectMilestoneBrowserScreenData,
      ticketDetailPanel: mockProjectMilestoneBrowserTicketDetailPanelData,
    } satisfies ProjectMilestoneBrowserScreenData,
    actions: baseActions,
  },
  quarterScale: {
    data: {
      ...mockProjectMilestoneBrowserScreenData,
      timeline: {
        ...mockProjectMilestoneBrowserScreenData.timeline,
        selectedScale: 'quarter',
        periodLabel: quarterTimelineHeader.periodLabel,
        headerGroups: quarterTimelineHeader.headerGroups,
        headerCells: quarterTimelineHeader.headerCells,
        todayOffsetPercent: quarterTimelineHeader.todayOffsetPercent,
      },
    } satisfies ProjectMilestoneBrowserScreenData,
    actions: baseActions,
  },
  yearScale: {
    data: {
      ...mockProjectMilestoneBrowserScreenData,
      timeline: {
        ...mockProjectMilestoneBrowserScreenData.timeline,
        selectedScale: 'year',
        periodLabel: yearTimelineHeader.periodLabel,
        headerGroups: yearTimelineHeader.headerGroups,
        headerCells: yearTimelineHeader.headerCells,
        todayOffsetPercent: yearTimelineHeader.todayOffsetPercent,
      },
    } satisfies ProjectMilestoneBrowserScreenData,
    actions: baseActions,
  },
  offscreenNavigation: {
    data: mockProjectMilestoneBrowserScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: {
      ...mockProjectMilestoneBrowserScreenData,
      listRows: [],
      listSearchCriteria: {
        milestoneName: '검색 결과 없음',
      },
      listInfinite: {
        hasNextPage: false,
        isInitialLoading: false,
        isFetchingNextPage: false,
        isLoadMoreError: false,
      },
      timeline: {
        ...mockProjectMilestoneBrowserScreenData.timeline,
        searchCriteria: {
          milestoneName: '검색 결과 없음',
        },
        rows: [],
      },
    } satisfies ProjectMilestoneBrowserScreenData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectMilestoneBrowserScreenData,
      errorMessage: '마일스톤 화면을 불러오지 못했습니다.',
    } satisfies ProjectMilestoneBrowserScreenData,
    actions: createScenarioActions(baseActions, {
      onExportCsv: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'CSV 내보내기에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectMilestoneBrowserScreenData,
    actions: createScenarioActions(baseActions, {
      onSelectProject: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onLoadMore: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
