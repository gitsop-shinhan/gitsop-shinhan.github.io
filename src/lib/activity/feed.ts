const toText = (value?: string | number | null) => String(value ?? '').trim();

export const normalizeActivityToken = (value: unknown): string =>
  toText(value as string | number | null).toUpperCase().replace(/[\s-]+/g, '_');

export const resolveActivityEventCode = (input: {
  actor?: string;
  object?: string;
  action?: string;
  fallbackType?: string;
}) => {
  const actor = normalizeActivityToken(input.actor);
  const object = normalizeActivityToken(input.object);
  const normalizedAction = normalizeActivityToken(input.action);
  const action = normalizedAction === 'DETETED' ? 'DETECTED' : normalizedAction;
  const fallbackType = normalizeActivityToken(input.fallbackType);

  if (object === 'MR') {
    if (action === 'CREATED') return 'MR_CREATED';
    if (action === 'CHANGED' || action === 'UPDATED' || action === 'EDITED') return 'MR_UPDATED';
    if (action === 'CLOSED') return 'MR_CLOSED';
    if (action === 'REOPENED') return 'MR_REOPENED';
    if (action === 'MERGED') return 'MR_MERGED';
    if (action === 'APPROVED') return 'MR_APPROVAL';
    if (action === 'REJECTED') return 'MR_APPROVAL_REJECT';
    if (action === 'REMOVED' || action === 'CANCELED') return 'MR_APPROVAL_REVOKED';
    if (action === 'REQUESTED') return 'REBASE_REQUIRED';
    if (action === 'DETECTED') return 'CONFLICT_DETECTED';
  }

  if (object === 'COMMENT') {
    if (action === 'ADDED' || action === 'CREATED') return 'COMMENT_ADDED';
    if (action === 'CHANGED' || action === 'UPDATED' || action === 'EDITED') return 'COMMENT_EDITED';
    if (action === 'DELETED' || action === 'REMOVED') return 'COMMENT_DELETED';
  }

  if (object === 'DIFF_COMMENT') {
    if (action === 'RESOLVED') return 'DIFF_COMMENT_RESOLVED';
    if (action === 'ADDED' || action === 'CREATED') return 'DIFF_COMMENT_ADDED';
    if (action === 'CHANGED' || action === 'UPDATED' || action === 'EDITED') return 'DIFF_COMMENT_EDITED';
    if (action === 'DELETED' || action === 'REMOVED') return 'DIFF_COMMENT_DELETED';
  }

  if (object === 'TICKET_COMMENT') {
    if (action === 'ADDED' || action === 'CREATED') return 'TICKET_COMMENT_CREATED';
    if (action === 'CHANGED' || action === 'UPDATED' || action === 'EDITED') return 'TICKET_COMMENT_CHANGED';
    if (action === 'DELETED' || action === 'REMOVED') return 'TICKET_COMMENT_DELETED';
  }

  if (object === 'PIPELINE') {
    if (action === 'STARTED') return 'PIPELINE_STARTED';
    if (action === 'RESTARTED') return 'PIPELINE_RESTARTED';
    if (action === 'SUCCEEDED') return 'PIPELINE_SUCCEEDED';
    if (action === 'FAILED') return 'PIPELINE_FAILED';
    if (action === 'CANCELED') return 'PIPELINE_CANCELED';
    if (action === 'CHANGED' || action === 'UPDATED' || action === 'EDITED') return 'PIPELINE_CHANGED';
  }

  if (object === 'SECURITY') {
    if (action === 'STARTED') return 'SECURITY_STARTED';
    if (action === 'SUCCEEDED' || action === 'COMPLETED') return 'SECURITY_COMPLETED';
    if (action === 'DETECTED' || action === 'FOUND') return 'SECURITY_FOUND';
  }

  if (object === 'GROUP') {
    if (action === 'ADDED' || action === 'CREATED') return 'GROUP_MEMBER_ADDED';
    if (action === 'REMOVED' || action === 'DELETED') return 'GROUP_MEMBER_REMOVED';
  }

  if (object === 'REPOSITORY') {
    if (action === 'CREATED') return 'REPOSITORY_CREATE_REQUESTED';
    if (action === 'APPROVED') return 'REPOSITORY_APPROVAL';
    if (action === 'REJECTED') return 'REPOSITORY_APPROVAL_REJECT';
    if (action === 'CANCELED') return 'REPOSITORY_CANCELED';
  }

  if (object === 'TESTMR') {
    if (action === 'CHANGED' || action === 'UPDATED' || action === 'EDITED') return 'TESTMR_CHANGED';
    if (action === 'SUCCEEDED') return 'TESTMR_SUCCEEDED';
    if (action === 'CHECKED') return 'TESTMR_CHECKED';
  }

  if (object === 'COMMIT' && action === 'PUSHED') {
    return 'COMMITS_PUSHED';
  }

  if (object === 'BRANCH') {
    if (action === 'PUSHED') return 'COMMITS_PUSHED';
    if (action === 'CREATED') return 'BRANCH_CREATED';
    if (action === 'DELETED') return 'BRANCH_DELETED';
  }

  if (object === 'REBASE') {
    if (action === 'REQUESTED' || action === 'REQUIRED' || action === 'DETECTED') {
      return 'REBASE_REQUIRED';
    }
    if (action === 'SUCCEEDED' || action === 'COMPLETED') {
      return 'REBASED';
    }
  }

  if (actor.includes('RINO') && action === 'ADDED') {
    return 'SECURITY_FOUND';
  }

  if (fallbackType) {
    return fallbackType;
  }
  if (object && action) {
    return `${object}_${action}`;
  }
  if (action) {
    return action;
  }
  if (object) {
    return object;
  }
  return 'ACTIVITY';
};

export const isActivityMarkdownBodyEvent = (eventCode?: string) => {
  const normalized = normalizeActivityToken(eventCode);
  return (
    normalized.includes('COMMENT')
    || normalized.includes('REVIEW')
    || normalized.includes('APPROVAL')
  );
};

export const resolveActivityActorDisplayName = (input: {
  actor?: string;
  userName?: string;
  userId?: string;
}) => {
  const userName = toText(input.userName);
  if (userName) {
    return userName;
  }

  const userId = toText(input.userId);
  if (userId) {
    return userId;
  }

  const actor = normalizeActivityToken(input.actor);
  if (!actor || actor === 'SYSTEM') {
    return '';
  }
  if (actor.includes('RINO')) {
    return 'RinoBot';
  }
  if (actor.includes('BOT')) {
    return 'AI Review Bot';
  }
  return toText(input.actor) || 'System';
};
