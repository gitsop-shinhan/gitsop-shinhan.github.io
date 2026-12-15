import type { PipelineDisplayStatus } from '@/components/pipelines/common/pipeline-status';

export type PipelineStatusStoryScenario = {
  forceHover?: boolean;
  statuses: PipelineDisplayStatus[];
};

export const pipelineStatusScenarios: Record<string, PipelineStatusStoryScenario> = {
  iconTextDefault: {
    statuses: ['running', 'passed', 'pending', 'failed', 'canceled', 'manual', 'skipped'],
  },
  iconTextHover: {
    forceHover: true,
    statuses: ['running', 'passed', 'pending', 'failed', 'canceled', 'manual', 'skipped'],
  },
  iconOnlyDefault: {
    statuses: ['running', 'passed', 'pending', 'failed', 'canceled', 'manual', 'skipped', 'no_pipeline'],
  },
  iconOnlyHover: {
    forceHover: true,
    statuses: ['running', 'passed', 'pending', 'failed', 'canceled', 'manual', 'skipped', 'no_pipeline'],
  },
};
