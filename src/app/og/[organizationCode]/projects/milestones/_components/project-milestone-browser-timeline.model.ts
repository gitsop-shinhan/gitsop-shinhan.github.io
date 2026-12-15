import type {
  ProjectMilestoneTimelineRow,
} from '@/components/projects/project-milestone-browser-screen/types';
import {
  toTimelineBarMetrics,
  type MilestoneSummary,
} from '@/lib/projects/milestone-model';
import {
  getCompletedTicketTimelineRange,
  resolveTimelineOffscreenDirection,
} from './project-milestone-browser-timeline.helpers';

export const buildMilestoneTimelineRows = (
  summaries: MilestoneSummary[],
  visibleStartDate: Date,
  visibleEndDate: Date,
  completedTicketSummaryLabel: (count: number) => string,
) => {
  return summaries.flatMap<ProjectMilestoneTimelineRow>((summary) => {
    const activeTickets = summary.tickets
      .filter((ticket) => ticket.progressStatus !== 'completed')
      .sort((left, right) => left.startDate.localeCompare(right.startDate));
    const completedTickets = summary.tickets.filter((ticket) => ticket.progressStatus === 'completed');
    const completedRange = getCompletedTicketTimelineRange(summary.tickets);

    const milestoneRow: ProjectMilestoneTimelineRow = {
      key: `${summary.milestone.id}-row`,
      milestoneId: summary.milestone.id,
      startDate: summary.milestone.startDate,
      endDate: summary.milestone.endDate,
      label: summary.milestone.name,
      kind: 'milestone',
      depth: 0,
      status: summary.status,
      collapsible: true,
      defaultExpanded: true,
      offscreenDirection: resolveTimelineOffscreenDirection({
        startDate: summary.milestone.startDate,
        endDate: summary.milestone.endDate,
        visibleStartDate,
        visibleEndDate,
      }),
      bar: (() => {
        const metrics = toTimelineBarMetrics(
          summary.milestone.startDate,
          summary.milestone.endDate,
          visibleStartDate,
          visibleEndDate,
        );

        if (!metrics) {
          return undefined;
        }

        return {
          ...metrics,
          progressPercent: summary.progressPercent,
          tone: 'milestone' as const,
        };
      })(),
    };

    const ticketRows = activeTickets.map<ProjectMilestoneTimelineRow>((ticket) => ({
      key: `${summary.milestone.id}-${ticket.id}`,
      milestoneId: summary.milestone.id,
      ticketId: ticket.id,
      parentMilestoneId: summary.milestone.id,
      startDate: ticket.startDate,
      endDate: ticket.endDate,
      label: ticket.title,
      secondaryLabel: ticket.code,
      kind: 'ticket',
      depth: 1,
      status: ticket.progressStatus,
      offscreenDirection: resolveTimelineOffscreenDirection({
        startDate: ticket.startDate,
        endDate: ticket.endDate,
        visibleStartDate,
        visibleEndDate,
      }),
      bar: (() => {
        const metrics = toTimelineBarMetrics(
          ticket.startDate,
          ticket.endDate,
          visibleStartDate,
          visibleEndDate,
        );

        if (!metrics) {
          return undefined;
        }

        return {
          ...metrics,
          tone: 'ticket' as const,
        };
      })(),
    }));

    const completedSummaryRow = completedTickets.length > 0
      ? (() => {
        const metrics = completedRange
          ? toTimelineBarMetrics(
            completedRange.startDate,
            completedRange.endDate,
            visibleStartDate,
            visibleEndDate,
          )
          : undefined;

        return {
          key: `${summary.milestone.id}-completed`,
          milestoneId: summary.milestone.id,
          parentMilestoneId: summary.milestone.id,
          startDate: completedRange?.startDate,
          endDate: completedRange?.endDate,
          label: completedTicketSummaryLabel(completedTickets.length),
          kind: 'completed_summary' as const,
          depth: 1,
          status: 'completed' as const,
          countBadge: completedTickets.length,
          offscreenDirection: resolveTimelineOffscreenDirection({
            startDate: completedRange?.startDate,
            endDate: completedRange?.endDate,
            visibleStartDate,
            visibleEndDate,
          }),
          bar: metrics
            ? {
              ...metrics,
              tone: 'completed_summary' as const,
            }
            : undefined,
        };
      })()
      : undefined;

    return [
      milestoneRow,
      ...ticketRows,
      ...(completedSummaryRow ? [completedSummaryRow] : []),
    ];
  });
};
