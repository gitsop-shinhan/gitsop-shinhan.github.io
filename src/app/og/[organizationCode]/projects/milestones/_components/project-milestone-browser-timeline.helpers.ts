export type TimelineOffscreenDirection = 'left' | 'right';

type TimelineOffscreenDirectionInput = {
  startDate?: string;
  endDate?: string;
  visibleStartDate: Date;
  visibleEndDate: Date;
};

type TimelineTicketRangeItem = {
  progressStatus: string;
  startDate: string;
  endDate: string;
};

const toStartOfDay = (value: string) => {
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  parsed.setHours(0, 0, 0, 0);
  return parsed;
};

export const resolveTimelineOffscreenDirection = ({
  startDate,
  endDate,
  visibleStartDate,
  visibleEndDate,
}: TimelineOffscreenDirectionInput): TimelineOffscreenDirection | undefined => {
  if (!startDate || !endDate) {
    return undefined;
  }

  const itemStart = toStartOfDay(startDate);
  const itemEnd = toStartOfDay(endDate);
  if (!itemStart || !itemEnd) {
    return undefined;
  }

  if (itemEnd < visibleStartDate) {
    return 'left';
  }

  if (itemStart > visibleEndDate) {
    return 'right';
  }

  return undefined;
};

export const getCompletedTicketTimelineRange = (tickets: TimelineTicketRangeItem[]) => {
  const completedTickets = tickets.filter((ticket) => ticket.progressStatus === 'completed');
  if (completedTickets.length === 0) {
    return undefined;
  }

  const startDate = completedTickets.reduce((currentMin, ticket) => {
    return ticket.startDate < currentMin ? ticket.startDate : currentMin;
  }, completedTickets[0]?.startDate ?? '');
  const endDate = completedTickets.reduce((currentMax, ticket) => {
    return ticket.endDate > currentMax ? ticket.endDate : currentMax;
  }, completedTickets[0]?.endDate ?? '');
  if (!startDate || !endDate) {
    return undefined;
  }

  return {
    startDate,
    endDate,
  };
};
