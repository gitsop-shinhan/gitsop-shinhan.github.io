type DashboardActivityTemplateLabelInput = {
  object?: string;
  projectId?: string | number;
  mrInfoSeq?: string | number | null;
  taskId?: string | number | null;
};

type DashboardActivityTemplateLabelMaps = {
  projectLabels?: Record<number, string>;
  ticketLabels?: Record<number, string>;
  ticketProjectLabelsByTaskId?: Record<number, string>;
  ticketProjectIdsByTaskId?: Record<number, number>;
  pmsLabelsByTaskId?: Record<number, string>;
  milestoneLabelsByTaskId?: Record<number, string>;
  milestoneIdsByTaskId?: Record<number, number>;
  milestoneProjectIdsByTaskId?: Record<number, number>;
};

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const toText = (value?: string | number | null) => String(value ?? '').trim();

const normalizeActivityObject = (value?: string) => toText(value).toUpperCase();

export const buildDashboardActivityTicketLookupKey = (input: {
  taskId?: string | number | null;
}) => {
  const taskId = toPositiveInteger(input.taskId);
  if (!taskId) {
    return undefined;
  }
  return taskId;
};

export const resolveDashboardActivityTemplateLabels = (
  item: DashboardActivityTemplateLabelInput,
  maps: DashboardActivityTemplateLabelMaps,
) => {
  const object = normalizeActivityObject(item.object);
  const projectId = toPositiveInteger(item.projectId);
  const taskId = toPositiveInteger(item.taskId);

  const isProjectActivity = object === 'PROJECT';
  const isTicketActivity = object === 'TICKET' || object === 'TICKET_COMMENT';
  const isMilestoneActivity = object === 'MILESTONE';

  if (isProjectActivity && projectId) {
    const projectLabel =
      maps.projectLabels?.[projectId]?.trim()
      || `PMS-${String(projectId)}`;
    return { projectLabel };
  }

  if (isMilestoneActivity) {
    if (!taskId) {
      return {
        pmsLabel: '-',
        milestoneLabel: '-',
      };
    }

    const milestoneId = maps.milestoneIdsByTaskId?.[taskId];
    return {
      projectId: maps.milestoneProjectIdsByTaskId?.[taskId],
      taskId,
      milestoneId,
      pmsLabel: maps.pmsLabelsByTaskId?.[taskId]?.trim() || '-',
      milestoneLabel: maps.milestoneLabelsByTaskId?.[taskId]?.trim() || (milestoneId ? `ML-${String(milestoneId)}` : '-'),
    };
  }

  if (!isTicketActivity || !taskId) {
    return {};
  }

  const ticketLookupKey = buildDashboardActivityTicketLookupKey({ taskId });
  const projectLabel =
    (ticketLookupKey ? maps.ticketProjectLabelsByTaskId?.[ticketLookupKey]?.trim() : '')
    || `PMS-TASK-${String(taskId)}`;
  const ticketLabel =
    (ticketLookupKey ? maps.ticketLabels?.[ticketLookupKey]?.trim() : '')
    || `TICKET-${String(taskId)}`;

  return {
    projectId: ticketLookupKey
      ? maps.ticketProjectIdsByTaskId?.[ticketLookupKey]
      : undefined,
    projectLabel,
    ticketLabel,
    taskId,
  };
};
