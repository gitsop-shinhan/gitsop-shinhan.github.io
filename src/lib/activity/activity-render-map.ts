import type { ResolveActivityCaseInput } from './activity-case-rules.internal.ts';

type ActivityRenderRuleType = '1a' | '1b' | '1c' | '2a' | '2b' | '2c' | '2d' | '2e';

type ActivityRenderRuleVariant =
  | 'systemGeneral'
  | 'mrApproval'
  | 'mrMerged'
  | 'mrRejected'
  | 'pipelinePassed'
  | 'pipelineFailed'
  | 'aiCodeReview'
  | 'commitPush'
  | 'pipelineChange'
  | 'securityReview'
  | 'ticketChange'
  | 'mrComment'
  | 'diffComment'
  | 'userComment';

type ActivityRuleToken = string | undefined | readonly (string | undefined)[];

type ActivityRenderKind = 'SYSTEM' | 'COMMENT';

type ActivityRuleEntry = {
  actor?: ActivityRuleToken;
  object?: ActivityRuleToken;
  action?: ActivityRuleToken;
  context?: ActivityRuleToken;
  kind?: ActivityRuleToken;
  renderType: ActivityRenderRuleType;
  variant?: ActivityRenderRuleVariant;
};

export type NormalizedActivityRenderRuleInput = ResolveActivityCaseInput & {
  actor?: string;
  object?: string;
  action?: string;
  context?: string;
  eventCode?: string;
  actorName?: string;
  userId?: string;
  kind: ActivityRenderKind;
};

export type ResolvedActivityRenderRule = ActivityRuleEntry;

const normalizeActivityBaseToken = (value?: string) =>
  (value ?? '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_')
    .replace(/_+/g, '_');

const normalizeCompactActivityToken = (value?: string) =>
  normalizeActivityBaseToken(value).replace(/_/g, '');

const normalizeCompactActivityIdentifier = (value?: string) =>
  normalizeActivityBaseToken(value).replace(/[^A-Z0-9]/g, '');

const NORMALIZED_TOKEN_ALIASES: Record<string, string> = {
  EDITED: 'CHANGED',
  UPDATED: 'CHANGED',
  MODIFIED: 'CHANGED',
  REMOVED: 'DELETED',
  DETETED: 'DETECTED',
  REJECT: 'REJECTED',
  CANCELLED: 'CANCELED',
  REPO: 'REPOSITORY',
  PIPELINE_SEVER: 'PIPELINE_SERVER',
  ENVIROMENT: 'ENVIRONMENT',
  TEMPLETE: 'TEMPLATE',
} as const;

const AI_REVIEW_ACTOR_ALIASES = ['AIREVIEW', 'AIREVIEWBOT', 'TECHGUY', 'TECHAI'] as const;
const SECURITY_ACTOR_ALIASES = ['RINOBOT', 'JIKIRINO'] as const;

const normalizeAliasedToken = (value?: string) => {
  const normalized = normalizeActivityBaseToken(value);
  return NORMALIZED_TOKEN_ALIASES[normalized] ?? normalized;
};

export const normalizeActivityActionToken = (value?: string) =>
  normalizeAliasedToken(value);

export const normalizeActivityObjectToken = (value?: string) =>
  normalizeAliasedToken(value);

export const normalizeActivityContextToken = (value?: string) => {
  const normalized = normalizeAliasedToken(value);
  return normalized || undefined;
};

export const normalizeActivityEventCode = (eventCode?: string) =>
  normalizeActivityBaseToken(eventCode)
    .split('_')
    .filter(Boolean)
    .map((segment) => normalizeAliasedToken(segment))
    .join('_');

export const normalizeActivityActorToken = (
  actor?: string,
  actorName?: string,
  userId?: string,
) => {
  const normalizedActor = normalizeAliasedToken(actor);
  const compactActor = normalizeCompactActivityToken(actor);
  const compactActorName = normalizeCompactActivityToken(actorName);
  const compactUserId = normalizeCompactActivityIdentifier(userId);

  if (
    SECURITY_ACTOR_ALIASES.includes(compactActor as typeof SECURITY_ACTOR_ALIASES[number])
    || SECURITY_ACTOR_ALIASES.some((alias) => compactActorName.includes(alias))
    || compactUserId.includes('RINO')
  ) {
    return 'SECURITY';
  }

  if (compactActor === 'ECAMS') {
    return 'ECAMS';
  }

  if (
    AI_REVIEW_ACTOR_ALIASES.includes(compactActor as typeof AI_REVIEW_ACTOR_ALIASES[number])
    || AI_REVIEW_ACTOR_ALIASES.some((alias) => compactActorName.includes(alias))
    || AI_REVIEW_ACTOR_ALIASES.some((alias) => compactUserId.includes(alias))
    || compactActor.includes('BOT')
    || compactActorName.includes('BOT')
    || compactUserId.includes('BOT')
  ) {
    return 'BOT';
  }

  return normalizedActor || undefined;
};

const resolveActivityRenderKind = (
  input: ResolveActivityCaseInput,
  normalizedEventCode?: string,
): ActivityRenderKind => {
  if (
    normalizedEventCode?.includes('COMMENT')
    || normalizedEventCode?.includes('REVIEW')
    || input.hasExplicitComment
    || input.hasBody
    || input.hasInlineDiff
    || input.hasReplies
  ) {
    return 'COMMENT';
  }

  return 'SYSTEM';
};

export const normalizeActivityRenderRuleInput = (
  input: ResolveActivityCaseInput,
): NormalizedActivityRenderRuleInput => {
  const normalizedEventCode = normalizeActivityEventCode(input.eventCode);

  return {
    ...input,
    eventCode: normalizedEventCode,
    actorName: input.actorName?.trim(),
    userId: input.userId?.trim(),
    actor: normalizeActivityActorToken(input.actor, input.actorName, input.userId),
    object: normalizeActivityObjectToken(input.object),
    action: normalizeActivityActionToken(input.action),
    context: normalizeActivityContextToken(input.context),
    kind: resolveActivityRenderKind(input, normalizedEventCode),
  };
};

const BLANK_CONTEXT = [undefined] as const;
const REPOSITORY_OR_BLANK_CONTEXT = ['REPOSITORY', undefined] as const;
const PROJECT_OR_BLANK_CONTEXT = ['PROJECT', undefined] as const;

const CSV_ACTIVITY_RENDER_RULES: readonly ActivityRuleEntry[] = [
  {
    actor: 'USER',
    object: 'MR',
    action: ['CREATED', 'CHANGED', 'CLOSED', 'CANCELED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'SYSTEM',
    object: 'MR',
    action: ['DETECTED', 'REQUESTED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TESTMR',
    action: ['CREATED', 'CHANGED', 'CLOSED', 'CANCELED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'SYSTEM',
    object: 'TESTMR',
    action: 'REQUESTED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'SYSTEM',
    object: 'TESTMR',
    action: 'SUCCEEDED',
    context: BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'PIPELINE',
    action: ['STARTED', 'RESTARTED', 'CANCELED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'SYSTEM',
    object: 'PIPELINE',
    action: 'SUCCEEDED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1b',
    variant: 'pipelinePassed',
  },
  {
    actor: 'SYSTEM',
    object: 'PIPELINE',
    action: 'FAILED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1b',
    variant: 'pipelineFailed',
  },
  {
    actor: 'USER',
    object: 'PIPELINE',
    action: 'CHANGED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '2b',
    variant: 'pipelineChange',
  },
  {
    actor: 'USER',
    object: 'REPOSITORY',
    action: ['CREATED', 'APPROVED', 'REJECTED', 'CANCELED'],
    context: BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'SETTINGS',
    action: 'CHANGED',
    context: 'REPOSITORY',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'BRANCH',
    action: ['CREATED', 'DELETED'],
    context: 'REPOSITORY',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TAG',
    action: ['CREATED', 'DELETED'],
    context: 'REPOSITORY',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'GROUP',
    action: ['CREATED', 'DELETED'],
    context: BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'PROJECT',
    action: ['CREATED', 'APPROVED', 'REJECTED', 'CANCELED', 'CHANGED'],
    context: BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TICKET',
    action: ['CREATED', 'DELETED'],
    context: 'PROJECT',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TICKET',
    action: 'CHANGED',
    context: 'PROJECT',
    kind: 'SYSTEM',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TICKET',
    action: 'CLOSED',
    context: PROJECT_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TICKET',
    action: 'CHANGED',
    context: PROJECT_OR_BLANK_CONTEXT,
    kind: 'COMMENT',
    renderType: '2d',
    variant: 'ticketChange',
  },
  {
    actor: 'USER',
    object: 'MILESTONE',
    action: ['CREATED', 'CHANGED', 'DELETED', 'EXPORT'],
    context: 'PROJECT',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'BOARD',
    action: ['CREATED', 'CHANGED', 'DELETED'],
    context: 'PROJECT',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TICKET_COMMENT',
    action: ['CHANGED', 'DELETED'],
    context: PROJECT_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TICKET_COMMENT',
    action: 'CREATED',
    context: PROJECT_OR_BLANK_CONTEXT,
    renderType: '2e',
    variant: 'userComment',
  },
  {
    actor: 'SECURITY',
    object: 'SECURITY',
    action: 'STARTED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'securityReview',
  },
  {
    actor: 'SECURITY',
    object: 'SECURITY',
    action: ['COMPLETED', 'SUCCEEDED', 'DETECTED', 'FOUND'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '2c',
    variant: 'securityReview',
  },
  {
    actor: 'USER',
    object: 'BRANCH',
    action: 'PUSHED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '2a',
    variant: 'commitPush',
  },
  {
    actor: 'USER',
    object: 'COMMENT',
    action: 'CREATED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '2e',
    variant: 'mrComment',
  },
  {
    actor: 'USER',
    object: 'COMMENT',
    action: ['CHANGED', 'DELETED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'BOT',
    object: 'COMMENT',
    action: 'CREATED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1c',
    variant: 'aiCodeReview',
  },
  {
    actor: 'USER',
    object: 'DIFF_COMMENT',
    action: 'CREATED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '2e',
    variant: 'diffComment',
  },
  {
    actor: 'USER',
    object: 'DIFF_COMMENT',
    action: ['CHANGED', 'DELETED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    object: ['MR', 'TESTMR'],
    action: 'APPROVED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1b',
    variant: 'mrApproval',
  },
  {
    object: ['MR', 'TESTMR'],
    action: 'MERGED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1b',
    variant: 'mrMerged',
  },
  {
    object: ['MR', 'TESTMR'],
    action: 'REJECTED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1b',
    variant: 'mrRejected',
  },
  {
    actor: 'ECAMS',
    object: 'TESTMR',
    action: 'CHECKED',
    context: BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'SYSTEM',
    object: 'ITBPI',
    action: 'SUCCEEDED',
    context: 'TESTMR',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'REPOSITORY',
    action: ['CHANGED', 'DELETED'],
    context: 'ADMIN',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: ['PIPELINE_SERVER', 'COMMON_CODE', 'NOTICE'],
    action: ['CREATED', 'CHANGED', 'DELETED'],
    context: 'ADMIN',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'ENVIRONMENT',
    action: ['CREATED', 'CHANGED'],
    context: 'ADMIN',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'TEMPLATE',
    action: ['CREATED', 'CHANGED', 'DELETED', 'DOWNLOAD'],
    context: 'ADMIN',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'AUDIT',
    action: 'EXPORT',
    context: 'ADMIN',
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'USER',
    object: 'USER',
    action: ['CREATED', 'CHANGED', 'DELETED'],
    context: 'ADMIN',
    renderType: '1a',
    variant: 'systemGeneral',
  },
];

const LEGACY_ACTIVITY_RENDER_RULES: readonly ActivityRuleEntry[] = [
  {
    actor: 'SYSTEM',
    object: 'REBASE',
    action: ['REQUESTED', 'REQUIRED', 'DETECTED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'SYSTEM',
    object: 'REBASE',
    action: ['SUCCEEDED', 'COMPLETED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1a',
    variant: 'systemGeneral',
  },
  {
    actor: 'BOT',
    object: 'COMMENT',
    action: ['REVIEWED', 'REQUESTED'],
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '1c',
    variant: 'aiCodeReview',
  },
  {
    object: 'COMMIT',
    action: 'PUSHED',
    context: REPOSITORY_OR_BLANK_CONTEXT,
    renderType: '2a',
    variant: 'commitPush',
  },
  {
    object: ['TICKET', 'TASK', 'ISSUE', 'MILESTONE', 'PROJECT'],
    action: 'CHANGED',
    context: 'PROJECT',
    kind: 'COMMENT',
    renderType: '2d',
    variant: 'ticketChange',
  },
];

const ACTIVITY_RENDER_RULES: readonly ActivityRuleEntry[] = [
  ...CSV_ACTIVITY_RENDER_RULES,
  ...LEGACY_ACTIVITY_RENDER_RULES,
];

const matchesRuleToken = (
  expected: ActivityRuleToken | undefined,
  actual: string | undefined,
) => {
  if (!expected) {
    return true;
  }

  if (Array.isArray(expected)) {
    return expected.includes(actual);
  }

  return expected === actual;
};

export const resolveActivityRenderRule = (
  input: ResolveActivityCaseInput,
): ResolvedActivityRenderRule | null => {
  const normalized = normalizeActivityRenderRuleInput(input);

  return ACTIVITY_RENDER_RULES.find((rule) => (
    matchesRuleToken(rule.actor, normalized.actor)
    && matchesRuleToken(rule.object, normalized.object)
    && matchesRuleToken(rule.action, normalized.action)
    && matchesRuleToken(rule.kind, normalized.kind)
  )) ?? null;
};
