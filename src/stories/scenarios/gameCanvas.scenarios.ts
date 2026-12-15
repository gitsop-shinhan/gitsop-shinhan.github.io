import type { GameCanvasProps } from '@/components/gamification/game-canvas';
import { createMockGameCanvasDailyStats } from '@/components/gamification/game-canvas/daily-stats';

const showGameCanvasAlert = (message: string) => {
  globalThis.alert?.(message);
};

const mockDailyStats = createMockGameCanvasDailyStats();

export const gameCanvasScenarios: {
  happyPath: GameCanvasProps;
  emptyResult: GameCanvasProps;
  error: GameCanvasProps;
} = {
  happyPath: {
    actions: {
      onSelectNotice: () => {
        showGameCanvasAlert('notice action');
      },
      onSelectMergeRequest: () => {
        showGameCanvasAlert('mergeRequest action');
      },
      onSelectGit: () => {
        showGameCanvasAlert('git action');
      },
    },
    dailyStats: mockDailyStats,
    targetYear: 2026,
  },
  emptyResult: {
    actions: {
      onSelectNotice: () => {
        showGameCanvasAlert('empty notice action');
      },
      onSelectMergeRequest: () => {
        showGameCanvasAlert('empty mergeRequest action');
      },
      onSelectGit: () => {
        showGameCanvasAlert('empty git action');
      },
    },
    dailyStats: mockDailyStats,
    targetYear: 2026,
  },
  error: {
    actions: {
      onSelectNotice: () => {
        showGameCanvasAlert('error notice action');
      },
      onSelectMergeRequest: () => {
        showGameCanvasAlert('error mergeRequest action');
      },
      onSelectGit: () => {
        showGameCanvasAlert('error git action');
      },
    },
    dailyStats: mockDailyStats,
    targetYear: 2026,
  },
};
