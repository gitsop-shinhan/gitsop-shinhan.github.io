import type { ReviewThread } from '../../types/review.ts';
import {
  buildActivityInlineDiffContextByThreadId,
  extractActivityInlineDiffContextFromPatch,
  type ActivityInlineDiffBundle,
  type ActivityInlineDiffContext,
  type ActivityInlineDiffItem,
  type ActivityInlineDiffTarget,
} from './activity-inline-diff-resolution.ts';

export type DashboardInlineDiffContext = ActivityInlineDiffContext;
export type DashboardInlineDiffTarget = ActivityInlineDiffTarget;
export type DashboardActivityDiffItem = ActivityInlineDiffItem;
export type DashboardActivityDiffBundle = ActivityInlineDiffBundle;

const toText = (value?: string | number | null) => String(value ?? '').trim();

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

export const collectDashboardInlineDiffTargets = (
  threads: ReviewThread[],
): DashboardInlineDiffTarget[] => (
  threads.flatMap((thread) => {
    if (!thread.position) {
      return [];
    }

    const rootReview = thread.reviews.find((review) => review.id === thread.id) ?? thread.reviews[0];
    const projectId = toPositiveInteger(rootReview?.reviewText?.activityTemplate?.projectId);
    const mrInfoSeq = toText(rootReview?.mrInfoSeq);

    if (!projectId || !mrInfoSeq) {
      return [];
    }

    return [{
      threadId: thread.id,
      projectId,
      mrInfoSeq,
      position: thread.position,
    }];
  })
);

export const extractInlineDiffContextFromPatch = extractActivityInlineDiffContextFromPatch;

export const buildDashboardInlineDiffContextByThreadId = (
  targets: DashboardInlineDiffTarget[],
  bundlesByProjectIdAndMrInfoSeq: Record<string, DashboardActivityDiffBundle>,
): Record<number, DashboardInlineDiffContext> => (
  buildActivityInlineDiffContextByThreadId(targets, bundlesByProjectIdAndMrInfoSeq)
);
