import {
  PMS_KANBAN_COLUMN_TYPES,
  normalizePmsKanbanColumnType,
  type PmsKanbanColumnType,
} from '@/lib/projects/pms-column-type';

export type PmsTaskPriorityTone = 'high' | 'medium' | 'low';
export type PmsTaskProgressStatus = 'in_progress' | 'completed' | 'not_started';
export type PmsColumnType = PmsKanbanColumnType;

export type PmsTaskColumnLike = {
  columnId: number;
  name: string;
  orderNo: number;
  columnType?: string;
};

const normalizeColumnName = (value: string) => {
  return value.trim().toLowerCase().replace(/\s+/g, '');
};

export const normalizePmsColumnType = normalizePmsKanbanColumnType;

const resolveProgressStatusByColumnName = (
  columnName: string,
): PmsTaskProgressStatus | undefined => {
  if (columnName.includes('done') || columnName.includes('complete') || columnName.includes('완료')) {
    return 'completed';
  }

  if (
    columnName.includes('todo')
    || columnName.includes('backlog')
    || columnName.includes('notstarted')
    || columnName.includes('대기')
    || columnName.includes('예정')
  ) {
    return 'not_started';
  }

  if (columnName.includes('progress') || columnName.includes('doing') || columnName.includes('진행')) {
    return 'in_progress';
  }

  return undefined;
};

const resolveProgressStatusByColumnType = (
  columnType: string | undefined,
): PmsTaskProgressStatus | undefined => {
  switch (normalizePmsColumnType(columnType)) {
    case PMS_KANBAN_COLUMN_TYPES.OPEN:
      return 'not_started';
    case PMS_KANBAN_COLUMN_TYPES.CLOSED:
      return 'completed';
    case PMS_KANBAN_COLUMN_TYPES.NORMAL:
      return 'in_progress';
    default:
      return undefined;
  }
};

const resolveProgressStatusFromColumn = (
  column: Pick<PmsTaskColumnLike, 'name' | 'columnType'> | undefined,
): PmsTaskProgressStatus | undefined => {
  const statusByColumnType = resolveProgressStatusByColumnType(column?.columnType);
  if (statusByColumnType) {
    return statusByColumnType;
  }

  return resolveProgressStatusByColumnName(normalizeColumnName(column?.name ?? ''));
};

export const isPmsClosedColumn = (
  column: Pick<PmsTaskColumnLike, 'name' | 'columnType'> | undefined,
) => {
  return resolveProgressStatusFromColumn(column) === 'completed';
};

export const resolvePmsColumnTone = (
  column: Pick<PmsTaskColumnLike, 'name' | 'columnType'> | undefined,
) => {
  return isPmsClosedColumn(column) ? 'success' : 'neutral';
};

export const getPmsClosedColumnIds = (columns: PmsTaskColumnLike[]) => {
  return new Set(
    columns
      .filter((column) => isPmsClosedColumn(column))
      .map((column) => column.columnId),
  );
};

export const normalizePmsTaskPriority = (priority: string | undefined): PmsTaskPriorityTone => {
  const normalized = priority?.trim().toUpperCase() ?? '';

  if (normalized.startsWith('P1') || normalized.startsWith('P2') || normalized.includes('HIGH')) {
    return 'high';
  }

  if (normalized.startsWith('P3') || normalized.includes('MEDIUM')) {
    return 'medium';
  }

  return 'low';
};

export const getPmsTaskPriorityOrder = (priority: string | undefined) => {
  const normalized = normalizePmsTaskPriority(priority);

  if (normalized === 'high') {
    return 2;
  }

  if (normalized === 'medium') {
    return 1;
  }

  return 0;
};

export const resolvePmsTaskPriorityCode = (priority: PmsTaskPriorityTone) => {
  switch (priority) {
    case 'high':
      return 'P2';
    case 'medium':
      return 'P3';
    case 'low':
    default:
      return 'P4';
  }
};

export const resolvePmsTaskProgressStatus = (
  statusColumnId: number | undefined,
  columns: PmsTaskColumnLike[],
): PmsTaskProgressStatus => {
  const columnsById = new Map(columns.map((column) => [column.columnId, column]));
  const targetColumn = columnsById.get(statusColumnId ?? 0);
  const matchedStatus = resolveProgressStatusFromColumn(targetColumn);

  if (matchedStatus) {
    return matchedStatus;
  }

  const sortedColumns = [...columns].sort((left, right) => left.orderNo - right.orderNo);
  if (!targetColumn || sortedColumns.length === 0) {
    return 'in_progress';
  }

  const firstColumnId = sortedColumns[0]?.columnId;
  const lastColumnId = sortedColumns[sortedColumns.length - 1]?.columnId;
  if (firstColumnId && targetColumn.columnId === firstColumnId) {
    return 'not_started';
  }

  if (lastColumnId && targetColumn.columnId === lastColumnId) {
    return 'completed';
  }

  return 'in_progress';
};

export const resolvePmsTaskStatusColumnId = (
  progressStatus: PmsTaskProgressStatus,
  columns: PmsTaskColumnLike[],
) => {
  const sortedColumns = [...columns].sort((left, right) => left.orderNo - right.orderNo);
  if (sortedColumns.length === 0) {
    return undefined;
  }

  const matchedColumn = sortedColumns.find((column) => {
    return resolveProgressStatusFromColumn(column) === progressStatus;
  });

  if (matchedColumn) {
    return matchedColumn.columnId;
  }

  if (progressStatus === 'not_started') {
    return sortedColumns[0]?.columnId;
  }

  if (progressStatus === 'completed') {
    return sortedColumns[sortedColumns.length - 1]?.columnId;
  }

  return sortedColumns[Math.min(1, sortedColumns.length - 1)]?.columnId ?? sortedColumns[0]?.columnId;
};
