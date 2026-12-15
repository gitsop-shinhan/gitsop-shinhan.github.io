import type { ActivityRenderPreset } from './activity-case-rules.ts';

export const resolveActivityInlineDiffRenderPreset = (
  preset: ActivityRenderPreset,
  hasInlineDiffContext: boolean,
): ActivityRenderPreset => (
  hasInlineDiffContext ? 'dashboardFeed' : preset
);
