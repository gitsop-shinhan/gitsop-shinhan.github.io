import type { DiffRefs, ReviewThread } from '../../types/review.ts';
import {
  buildDashboardInlineDiffContextByThreadId,
  type DashboardActivityDiffBundle,
  type DashboardActivityDiffItem,
  type DashboardInlineDiffContext,
  type DashboardInlineDiffTarget,
} from './dashboard-inline-diff-context.ts';

export type MrDetailInlineDiffContextState = {
  projectId: number;
  mrInfoSeq: string;
  threads: ReviewThread[];
  diffItems: DashboardActivityDiffItem[];
  diffRefs?: DiffRefs;
};

export const createMrDetailInlineDiffContextState = (): MrDetailInlineDiffContextState => ({
  projectId: 0,
  mrInfoSeq: '',
  threads: [],
  diffItems: [],
  diffRefs: undefined,
});

export const applyMrDetailInlineDiffMeta = (
  state: MrDetailInlineDiffContextState,
  input: {
    projectId?: number;
    mrInfoSeq?: string;
  },
): MrDetailInlineDiffContextState => ({
  ...state,
  projectId: Number.isFinite(Number(input.projectId)) && Number(input.projectId) > 0
    ? Math.floor(Number(input.projectId))
    : 0,
  mrInfoSeq: String(input.mrInfoSeq ?? '').trim(),
});

export const applyMrDetailInlineDiffThreads = (
  state: MrDetailInlineDiffContextState,
  threads: ReviewThread[],
): MrDetailInlineDiffContextState => ({
  ...state,
  threads,
});

export const applyMrDetailInlineDiffItems = (
  state: MrDetailInlineDiffContextState,
  diffItems: DashboardActivityDiffItem[],
): MrDetailInlineDiffContextState => ({
  ...state,
  diffItems,
});

export const applyMrDetailInlineDiffRefs = (
  state: MrDetailInlineDiffContextState,
  diffRefs?: DiffRefs,
): MrDetailInlineDiffContextState => ({
  ...state,
  diffRefs,
});

export const resolveMrDetailInlineDiffContextByState = (
  state: MrDetailInlineDiffContextState,
): Record<number, DashboardInlineDiffContext> => {
  if (
    state.projectId <= 0
    || !state.mrInfoSeq
    || state.threads.length === 0
    || state.diffItems.length === 0
    || !state.diffRefs
  ) {
    return {};
  }

  const bundle: DashboardActivityDiffBundle = {
    diffItems: state.diffItems,
    diffRefs: state.diffRefs,
  };
  const targets: DashboardInlineDiffTarget[] = state.threads.flatMap((thread) => (
    thread.position
      ? [{
          threadId: thread.id,
          projectId: state.projectId,
          mrInfoSeq: state.mrInfoSeq,
          position: thread.position,
        }]
      : []
  ));

  return buildDashboardInlineDiffContextByThreadId(
    targets,
    {
      [`${String(state.projectId)}:${state.mrInfoSeq}`]: bundle,
    },
  );
};
