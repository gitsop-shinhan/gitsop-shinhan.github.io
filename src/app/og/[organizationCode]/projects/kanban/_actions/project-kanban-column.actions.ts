'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import { getApiClient } from '@/demo/client';
import {
  deleteProjectColumn,
  updateProjectColumn,
  reorderProjectColumns,
} from '@gitsop/pms-sdk';
import { toRecord, toText } from '@/lib/normalizers/primitive';

const ACTION_ERROR_KEYS = ['message', 'error', 'errorMessage', 'resultMessage', 'detail'] as const;

const extractErrorMessage = (source: unknown): string | undefined => {
  if (typeof source === 'string') {
    const trimmed = source.trim();
    return trimmed || undefined;
  }

  const root = toRecord(source);
  if (!root) {
    return undefined;
  }

  for (const key of ACTION_ERROR_KEYS) {
    const value = toText(root[key]);
    if (value) {
      return value;
    }
  }

  return undefined;
};

const toActionError = (error: unknown, fallbackMessage: string) => {
  if (error instanceof Error && error.message) {
    return error;
  }

  const root = toRecord(error);
  const message =
    extractErrorMessage(root?.response)
    ?? extractErrorMessage(root?.data)
    ?? extractErrorMessage(root?.response ? toRecord(root.response)?.data : undefined)
    ?? extractErrorMessage(error)
    ?? fallbackMessage;

  return new Error(message);
};

export const updateProjectKanbanColumnName = async (
  pmsId: number,
  columnId: number,
  name: string,
) => {
  try {
    await updateProjectColumn(getApiClient(), {
      pathParams: {
        pmsId,
        columnId,
      },
      body: { name },
    });
  } catch (error) {
    throw toActionError(error, clientFeedback('renameBoard'));
  }
};

export const reorderProjectKanbanColumns = async (
  pmsId: number,
  columnIds: number[],
) => {
  try {
    await reorderProjectColumns(getApiClient(), {
      pathParams: { pmsId },
      body: columnIds,
    });
  } catch (error) {
    throw toActionError(error, clientFeedback('moveBoard'));
  }
};

export const deleteProjectKanbanColumn = async (
  pmsId: number,
  columnId: number,
) => {
  try {
    await deleteProjectColumn(getApiClient(), {
      pathParams: {
        pmsId,
        columnId,
      },
    });
  } catch (error) {
    throw toActionError(error, clientFeedback('deleteBoard'));
  }
};
