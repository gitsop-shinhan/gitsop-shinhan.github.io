import type { ProjectMilestoneTimelineRow } from './types';

export type TimelineMilestoneBarLayout = 'full' | 'compact' | 'tight';

export type TimelineRenderedBar = NonNullable<ProjectMilestoneTimelineRow['bar']> & {
  layout: TimelineMilestoneBarLayout;
  renderedLeftPercent: number;
  renderedLeftPx: number;
  renderedDurationLeftPx: number;
  renderedWidthPercent: number;
  renderedWidthPx: number;
  renderedContentWidthPx: number;
};

export type TimelineRenderedRow = ProjectMilestoneTimelineRow & {
  renderedBar?: TimelineRenderedBar;
};

const TIMELINE_MILESTONE_FULL_LAYOUT_MIN_WIDTH = 228;
const TIMELINE_MILESTONE_COMPACT_LAYOUT_MIN_WIDTH = 132;
const TIMELINE_TICKET_MIN_INFO_WIDTH = 108;

const estimateTimelineTextWidthPx = (text: string) => {
  return Array.from(text).reduce((accumulator, character) => {
    if (/\s/.test(character)) {
      return accumulator + 4;
    }

    if (/[A-Z0-9]/i.test(character)) {
      return accumulator + 7;
    }

    return accumulator + 11;
  }, 0);
};

const getTimelineMilestoneMinimumContentWidthPx = (
  label: string,
  _progressPercent: number,
  layout: TimelineMilestoneBarLayout,
) => {
  const labelWidth = estimateTimelineTextWidthPx(label);

  if (layout === 'full') {
    return Math.max(
      TIMELINE_MILESTONE_FULL_LAYOUT_MIN_WIDTH,
      12 + 1 + 8 + 16 + 4 + labelWidth + 8 + 115 + 4 + 1 + 12,
    );
  }

  return Math.max(
    TIMELINE_MILESTONE_COMPACT_LAYOUT_MIN_WIDTH,
    8 + 1 + 4 + 16 + 4 + labelWidth + 6 + 96 + 4 + 1 + 8,
  );
};

const getTimelineTaskMinimumContentWidthPx = (label: string) => {
  return Math.max(
    TIMELINE_TICKET_MIN_INFO_WIDTH,
    12 + 16 + 4 + estimateTimelineTextWidthPx(label) + 12,
  );
};

const resolveTimelineMilestoneBarLayout = (
  label: string,
  progressPercent: number,
  sourceDurationWidthPx: number,
): TimelineMilestoneBarLayout => {
  if (
    sourceDurationWidthPx >= getTimelineMilestoneMinimumContentWidthPx(
      label,
      progressPercent,
      'full',
    )
  ) {
    return 'full';
  }

  return 'compact';
};

export const buildTimelineRenderedRows = ({
  rows,
  timelineGridWidth,
}: {
  rows: ProjectMilestoneTimelineRow[];
  timelineGridWidth: number;
}): TimelineRenderedRow[] => {
  return rows.map<TimelineRenderedRow>((row) => {
    if (!row.bar) {
      return { ...row, renderedBar: undefined };
    }

    const renderedLeftPercent = row.bar.leftPercent;
    const renderedLeftPx = (timelineGridWidth * renderedLeftPercent) / 100;
    const sourceDurationWidthPx = (timelineGridWidth * row.bar.widthPercent) / 100;
    const availableContentWidthPx = Math.max(0, timelineGridWidth - renderedLeftPx);
    const layout = row.kind === 'milestone'
      ? resolveTimelineMilestoneBarLayout(
        row.label,
        row.bar.progressPercent ?? 0,
        sourceDurationWidthPx,
      )
      : 'tight';

    const minimumContentWidthPx = row.kind === 'milestone'
      ? getTimelineMilestoneMinimumContentWidthPx(
        row.label,
        row.bar.progressPercent ?? 0,
        layout,
      )
      : getTimelineTaskMinimumContentWidthPx(row.label);
    const renderedContentWidthPx = Math.min(
      availableContentWidthPx,
      Math.max(sourceDurationWidthPx, minimumContentWidthPx),
    );
    const renderedWidthPx = sourceDurationWidthPx;
    const renderedWidthPercent = timelineGridWidth > 0
      ? (renderedWidthPx / timelineGridWidth) * 100
      : 0;
    const renderedDurationLeftPx = renderedLeftPx;

    return {
      ...row,
      renderedBar: {
        ...row.bar,
        layout,
        renderedLeftPercent,
        renderedLeftPx,
        renderedDurationLeftPx,
        renderedWidthPercent,
        renderedWidthPx,
        renderedContentWidthPx,
      },
    };
  });
};
