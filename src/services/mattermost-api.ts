import { clientFeedback } from '@/i18n/client-feedback';
import { getApiClient } from '@/demo/client';
import { toRecord, toText } from '@/lib/normalizers/primitive';

const ERROR_MESSAGE_KEYS = ['message', 'error', 'errorMessage', 'resultMessage', 'detail'] as const;
const LOOKUP_SUCCESS_KEYS = ['ok', 'result', 'status', 'message', 'resultMessage'] as const;
const LOOKUP_SUCCESS_TEXTS = new Set(['ok', 'success', 'succeeded']);

const extractErrorMessage = (source: unknown): string | undefined => {
  if (typeof source === 'string') {
    const trimmed = source.trim();
    return trimmed || undefined;
  }

  const root = toRecord(source);
  if (!root) {
    return undefined;
  }

  for (const key of ERROR_MESSAGE_KEYS) {
    const value = toText(root[key]);
    if (value) {
      return value;
    }
  }

  const nestedData = toRecord(root.data);
  if (!nestedData) {
    return undefined;
  }

  for (const key of ERROR_MESSAGE_KEYS) {
    const value = toText(nestedData[key]);
    if (value) {
      return value;
    }
  }

  return undefined;
};

const toRequestError = (error: unknown, fallbackMessage: string): Error => {
  if (error instanceof Error && error.message) {
    return error;
  }

  const root = toRecord(error);
  const message = extractErrorMessage(root?.data)
    ?? extractErrorMessage(root?.response)
    ?? extractErrorMessage(error)
    ?? fallbackMessage;

  return new Error(message);
};

export type MattermostChannelInfo = {
  id: string;
  name?: string;
  displayName?: string;
  type?: string;
  teamId?: string;
};

export type MattermostChannelLookupResult = MattermostChannelInfo & {
  ok: boolean;
};

const isSuccessfulLookupValue = (value: unknown) => {
  if (value === true) {
    return true;
  }

  const text = toText(value)?.toLowerCase();
  return text ? LOOKUP_SUCCESS_TEXTS.has(text) : false;
};

const resolveLookupOk = (source: unknown): boolean => {
  if (isSuccessfulLookupValue(source)) {
    return true;
  }

  const root = toRecord(source);
  if (!root) {
    return false;
  }

  const directMatch = LOOKUP_SUCCESS_KEYS.some((key) => isSuccessfulLookupValue(root[key]));
  if (directMatch) {
    return true;
  }

  return [root.result, root.data].some((nested) => {
    if (isSuccessfulLookupValue(nested)) {
      return true;
    }

    const nestedRecord = toRecord(nested);
    if (!nestedRecord) {
      return false;
    }

    return LOOKUP_SUCCESS_KEYS.some((key) => isSuccessfulLookupValue(nestedRecord[key]));
  });
};

const resolveChannelSource = (source: unknown) => {
  const root = toRecord(source);
  if (!root) {
    return undefined;
  }

  const nestedCandidates = [root.data, root.result]
    .map((candidate) => toRecord(candidate))
    .filter((candidate): candidate is NonNullable<typeof candidate> => Boolean(candidate));

  return nestedCandidates.find((candidate) => toText(candidate.id)) ?? root;
};

export async function lookupMattermostChannel(channelId: string): Promise<MattermostChannelLookupResult> {
  const normalizedChannelId = channelId.trim();
  if (!normalizedChannelId) {
    throw new Error(clientFeedback('missingChannel'));
  }

  try {
    const { getChannel } = await import('@gitsop/mattermost-sdk');
    const response = await getChannel(getApiClient(), {
      pathParams: {
        channelId: normalizedChannelId,
      },
    });
    const channel = resolveChannelSource(response);
    const ok = resolveLookupOk(response) || Boolean(toText(channel?.id));

    return {
      ok,
      id: toText(channel?.id) ?? normalizedChannelId,
      name: toText(channel?.name),
      displayName: toText(channel?.display_name),
      type: toText(channel?.type),
      teamId: toText(channel?.team_id),
    };
  } catch (error) {
    throw toRequestError(error, clientFeedback('channel'));
  }
}
