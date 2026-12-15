import { normalizeActivityToken } from '@/lib/activity/feed';

export type ActivitySummaryVariant = 'base' | 'withRepository';

const resolveNormalizedEventCode = (eventType: string) => normalizeActivityToken(eventType);

export const resolveActivitySummaryKey = (
  eventType: string,
  variant: ActivitySummaryVariant = 'base',
) => `templates.events.${resolveNormalizedEventCode(eventType)}.summary.${variant}`;

export const resolveActivityDetailKey = (eventType: string) =>
  `templates.events.${resolveNormalizedEventCode(eventType)}.detail.base`;
