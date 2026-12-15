import type { TimelineRenderedRow } from './timeline-render-metrics';

export type TimelineOffscreenDirection = 'left' | 'right';
export type TimelineOffscreenSource = 'viewport' | 'date_window';

export type TimelineOffscreenState = {
  offscreenFlag: 0 | 1;
  direction?: TimelineOffscreenDirection;
  source?: TimelineOffscreenSource;
  anchorDate?: string;
};

type ResolveTimelineOffscreenStateInput = {
  row: TimelineRenderedRow;
  timelineScrollLeft: number;
  timelineViewportWidth: number;
};

const resolveViewportOffscreenDirection = ({
  row,
  timelineScrollLeft,
  timelineViewportWidth,
}: ResolveTimelineOffscreenStateInput): TimelineOffscreenDirection | undefined => {
  if (!row.renderedBar || timelineViewportWidth <= 0) {
    return undefined;
  }

  const visibleStart = timelineScrollLeft;
  const visibleEnd = visibleStart + timelineViewportWidth;
  const barStart = row.renderedBar.renderedLeftPx;
  const barWidth = Math.max(row.renderedBar.renderedWidthPx, row.renderedBar.renderedContentWidthPx);
  const barEnd = barStart + barWidth;

  if (barEnd <= visibleStart) {
    return 'left';
  }
  if (barStart >= visibleEnd) {
    return 'right';
  }

  return undefined;
};

const resolveDateWindowAnchorDate = (row: TimelineRenderedRow, direction: TimelineOffscreenDirection) => {
  if (direction === 'left') {
    return row.endDate;
  }
  return row.startDate;
};

export const resolveTimelineOffscreenState = ({
  row,
  timelineScrollLeft,
  timelineViewportWidth,
}: ResolveTimelineOffscreenStateInput): TimelineOffscreenState => {
  const viewportDirection = resolveViewportOffscreenDirection({
    row,
    timelineScrollLeft,
    timelineViewportWidth,
  });

  if (viewportDirection) {
    return {
      offscreenFlag: 1,
      direction: viewportDirection,
      source: 'viewport',
    };
  }

  if (row.renderedBar) {
    return { offscreenFlag: 0 };
  }

  if (!row.offscreenDirection) {
    return { offscreenFlag: 0 };
  }

  const anchorDate = resolveDateWindowAnchorDate(row, row.offscreenDirection);
  if (!anchorDate) {
    return { offscreenFlag: 0 };
  }

  return {
    offscreenFlag: 1,
    direction: row.offscreenDirection,
    source: 'date_window',
    anchorDate,
  };
};
