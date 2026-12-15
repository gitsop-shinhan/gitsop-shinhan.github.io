export const PMS_KANBAN_COLUMN_TYPES = {
  OPEN: 'OPEN',
  NORMAL: 'NORMAL',
  CLOSED: 'CLOSED',
} as const;

export type PmsKanbanColumnType =
  typeof PMS_KANBAN_COLUMN_TYPES[keyof typeof PMS_KANBAN_COLUMN_TYPES];

export const normalizePmsKanbanColumnType = (
  value: string | null | undefined,
): PmsKanbanColumnType | undefined => {
  const normalized = value?.trim().toUpperCase();

  switch (normalized) {
    case PMS_KANBAN_COLUMN_TYPES.OPEN:
    case PMS_KANBAN_COLUMN_TYPES.NORMAL:
    case PMS_KANBAN_COLUMN_TYPES.CLOSED:
      return normalized;
    default:
      return undefined;
  }
};
