type ResolveLinkedTicketSummaryLabelInput = {
  fallbackLabel?: string;
  issueId?: string;
  taskTitle?: string;
  taskId?: number;
};

const toTrimmedText = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
};

export const resolveLinkedTicketSummaryLabel = ({
  fallbackLabel,
  issueId,
  taskTitle,
  taskId,
}: ResolveLinkedTicketSummaryLabelInput) =>
  toTrimmedText(taskTitle)
  ?? toTrimmedText(fallbackLabel)
  ?? toTrimmedText(issueId)
  ?? (typeof taskId === 'number' && taskId > 0 ? `TICKET-${String(taskId)}` : undefined);
