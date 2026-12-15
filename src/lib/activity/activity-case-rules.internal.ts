export type ActivityActorKind = 'system' | 'user' | 'bot' | 'security';

export type ActivityCaseType =
  | 'systemGeneral'
  | 'systemSpecific'
  | 'commentCommit'
  | 'commentPipeline'
  | 'commentSecurity'
  | 'commentTicket'
  | 'commentUser'
  | 'commentMrUser'
  | 'commentDiffUser'
  | 'fallback';

export type ActivityRenderPreset =
  | 'dashboardHome'
  | 'dashboardFeed'
  | 'mrDetail'
  | 'mrDetailFigma'
  | 'ticketDetail';

export type ActivityIconTone = 'default' | 'positive' | 'negative' | 'security' | 'comment';

export type ActivityStructuredCardKind = 'commit' | 'pipeline' | 'security' | 'generic' | 'ticketStatus' | null;

export type ActivityBodyMode = 'none' | 'inline' | 'bubble' | 'panel';

export type ActivityHeadlineMode = 'headlineOnly' | 'headlineWithBody' | 'panelHeader';

export type ActivityCollapsePolicy = 'none' | 'renderedHeight';

export type ActivitySurface = 'row' | 'card' | 'threadCard';

export type ActivityFooterMode = 'none' | 'expandLink' | 'commentSummary';

export type ActivityHeaderActionMode = 'none' | 'outlinedIconButtons';

export type ActivityNodeStyle =
  | 'systemDot'
  | 'systemIcon24'
  | 'userAvatar32'
  | 'botAvatar32'
  | 'securityAvatar32';

export type ActivityDiffMode = 'none' | 'fileHeaderTable';

export type ResolvedActivityCase = {
  type: ActivityCaseType;
  actorKind: ActivityActorKind;
  iconTone: ActivityIconTone;
  headlineMode: ActivityHeadlineMode;
  bodyMode: ActivityBodyMode;
  structuredCardKind: ActivityStructuredCardKind;
  collapsePolicy: ActivityCollapsePolicy;
  preferActorNode: boolean;
  showSummaryInline: boolean;
  showDetailLines: boolean;
  surface: ActivitySurface;
  footerMode: ActivityFooterMode;
  headerActionMode: ActivityHeaderActionMode;
  nodeStyle: ActivityNodeStyle;
  diffMode: ActivityDiffMode;
};

export type ResolveActivityCaseInput = {
  preset: ActivityRenderPreset;
  eventCode?: string;
  actorName?: string;
  userId?: string;
  actor?: string;
  object?: string;
  action?: string;
  context?: string;
  hasExplicitComment?: boolean;
  hasBody: boolean;
  hasDetailLines: boolean;
  hasInlineDiff: boolean;
  hasReplies: boolean;
};

type BuildResolvedCaseInput = {
  actorKind: ActivityActorKind;
  bodyMode?: ActivityBodyMode;
  collapsePolicy?: ActivityCollapsePolicy;
  diffMode?: ActivityDiffMode;
  footerMode?: ActivityFooterMode;
  headerActionMode?: ActivityHeaderActionMode;
  headlineMode?: ActivityHeadlineMode;
  iconTone: ActivityIconTone;
  nodeStyle: ActivityNodeStyle;
  showDetailLines?: boolean;
  showSummaryInline?: boolean;
  structuredCardKind?: ActivityStructuredCardKind;
  surface: ActivitySurface;
  type: ActivityCaseType;
};

const normalizeActivityEventCode = (eventCode?: string) =>
  (eventCode ?? '').trim().toUpperCase();

const isPositiveEvent = (eventCode?: string) => {
  const normalized = normalizeActivityEventCode(eventCode);
  return (
    normalized.includes('SUCCEEDED')
    || normalized.includes('APPROVAL')
    || normalized.includes('APPROVED')
    || normalized.includes('REBASED')
    || normalized.includes('COMPLETED')
  );
};

const isNegativeEvent = (eventCode?: string) => {
  const normalized = normalizeActivityEventCode(eventCode);
  return (
    normalized.includes('FAILED')
    || normalized.includes('REJECT')
    || normalized.includes('CONFLICT')
    || normalized.includes('BLOCKED')
  );
};

const isThreadPreset = (preset: ActivityRenderPreset) =>
  preset === 'mrDetail' || preset === 'mrDetailFigma';

const buildResolvedCase = ({
  actorKind,
  bodyMode,
  collapsePolicy,
  diffMode,
  footerMode,
  headerActionMode,
  headlineMode,
  iconTone,
  nodeStyle,
  showDetailLines,
  showSummaryInline,
  structuredCardKind,
  surface,
  type,
}: BuildResolvedCaseInput): ResolvedActivityCase => ({
  type,
  actorKind,
  iconTone,
  headlineMode: headlineMode ?? (surface === 'row' ? 'headlineOnly' : 'panelHeader'),
  bodyMode: bodyMode ?? (surface === 'threadCard' ? 'panel' : structuredCardKind || collapsePolicy === 'renderedHeight' ? 'bubble' : 'none'),
  structuredCardKind: structuredCardKind ?? null,
  collapsePolicy: collapsePolicy ?? 'none',
  preferActorNode: nodeStyle !== 'systemDot' && nodeStyle !== 'systemIcon24',
  showSummaryInline: showSummaryInline ?? surface === 'row',
  showDetailLines: showDetailLines ?? (surface !== 'row' && !structuredCardKind),
  surface,
  footerMode: footerMode ?? 'none',
  headerActionMode: headerActionMode ?? (surface === 'threadCard' ? 'outlinedIconButtons' : 'none'),
  nodeStyle,
  diffMode: diffMode ?? 'none',
});

const resolveSurface = (
  preset: ActivityRenderPreset,
  options?: {
    preferThread?: boolean;
    preferRow?: boolean;
  },
): ActivitySurface => {
  if (options?.preferRow) {
    return 'row';
  }
  if (options?.preferThread || isThreadPreset(preset)) {
    return 'threadCard';
  }
  return 'card';
};

const resolveNodeStyle = (
  actorKind: ActivityActorKind,
  surface: ActivitySurface,
): ActivityNodeStyle => {
  if (surface === 'row') {
    return 'systemDot';
  }
  if (actorKind === 'security') {
    return 'securityAvatar32';
  }
  if (actorKind === 'bot') {
    return 'botAvatar32';
  }
  return 'userAvatar32';
};

export const resolveActivityActorKind = (
  actor?: string,
  actorName?: string,
  userId?: string,
  eventCode?: string,
  object?: string,
): ActivityActorKind => {
  const normalizedActorToken = normalizeActivityEventCode(actor);
  const normalizedActorName = actorName?.trim().toLowerCase() ?? '';
  const normalizedUserId = userId?.trim().toLowerCase() ?? '';
  const normalizedEvent = normalizeActivityEventCode(eventCode);
  const normalizedObject = normalizeActivityEventCode(object);
  const isCommentLikeEvent = normalizedEvent.includes('COMMENT') || normalizedObject === 'COMMENT' || normalizedObject === 'DIFF_COMMENT';

  if (
    isCommentLikeEvent
    && normalizedActorName
    && normalizedActorName !== 'system'
  ) {
    if (
      normalizedActorName.includes('지키리노')
      || normalizedActorName.includes('jikirino')
      || normalizedUserId.includes('rino')
    ) {
      return 'security';
    }

    if (
      normalizedActorName.includes('bot')
      || normalizedActorName.includes('tech ai')
      || normalizedActorName.includes('ai review')
      || normalizedUserId.includes('bot')
      || normalizedUserId.includes('tech')
    ) {
      return 'bot';
    }

    return 'user';
  }

  if (normalizedActorToken === 'SYSTEM' || normalizedActorToken === 'SERVICE') {
    return 'system';
  }

  if (
    normalizedActorToken.includes('RINO')
    || normalizedActorToken.includes('SECURITY')
  ) {
    return 'security';
  }

  if (
    normalizedActorToken.includes('BOT')
    || normalizedActorToken.includes('TECH')
    || normalizedActorToken.includes('AI')
  ) {
    return 'bot';
  }

  if (
    normalizedActorToken.includes('USER')
    || normalizedActorToken.includes('ADMIN')
    || normalizedActorToken.includes('MEMBER')
  ) {
    return 'user';
  }

  if (
    normalizedActorName.includes('지키리노')
    || normalizedActorName.includes('jikirino')
    || normalizedUserId.includes('rino')
    || normalizedEvent.includes('SECURITY')
  ) {
    return 'security';
  }

  if (
    normalizedActorName.includes('bot')
    || normalizedActorName.includes('tech ai')
    || normalizedActorName.includes('ai review')
    || normalizedUserId.includes('bot')
    || normalizedUserId.includes('tech')
  ) {
    return 'bot';
  }

  if (!normalizedActorName || normalizedActorName === 'system') {
    return 'system';
  }

  return 'user';
};

const isSpecificSystemEvent = (input: {
  normalized: string;
  normalizedObject: string;
  normalizedAction: string;
}) => {
  if (input.normalizedObject === 'MR') {
    return (
      input.normalized.includes('MERGE')
      || input.normalized.includes('APPROVAL')
      || input.normalized.includes('REJECT')
      || input.normalizedAction === 'MERGED'
      || input.normalizedAction === 'APPROVED'
      || input.normalizedAction === 'REJECTED'
    );
  }

  if (input.normalizedObject === 'PIPELINE') {
    return (
      input.normalized.includes('SUCCEEDED')
      || input.normalized.includes('FAILED')
    );
  }

  return (
    input.normalized.includes('REBASE')
    || input.normalized.includes('CONFLICT')
  );
};

const resolveStructuredCardKind = (
  eventCode?: string,
  hasDetailLines = false,
): ActivityStructuredCardKind => {
  const normalized = normalizeActivityEventCode(eventCode);
  if (normalized === 'COMMITS_PUSHED') {
    return 'commit';
  }
  if (
    normalized === 'PIPELINE_STARTED'
    || normalized === 'PIPELINE_RESTARTED'
    || normalized === 'PIPELINE_CANCELED'
    || normalized === 'PIPELINE_CHANGED'
  ) {
    return 'pipeline';
  }
  if (normalized.includes('SECURITY')) {
    return 'security';
  }
  if (
    hasDetailLines
    && (
      normalized.includes('TICKET')
      || normalized.includes('TASK')
      || normalized.includes('PROJECT')
      || normalized.includes('ISSUE')
      || normalized.includes('MILESTONE')
    )
  ) {
    return 'generic';
  }
  return null;
};

const resolveIconTone = (
  eventCode?: string,
  actorKind?: ActivityActorKind,
): ActivityIconTone => {
  const normalized = normalizeActivityEventCode(eventCode);
  if (actorKind === 'security' || normalized.includes('SECURITY')) {
    return 'security';
  }
  if (normalized.includes('COMMENT')) {
    return 'comment';
  }
  if (isNegativeEvent(normalized)) {
    return 'negative';
  }
  if (isPositiveEvent(normalized)) {
    return 'positive';
  }
  return 'default';
};

export const resolveActivityCase = ({
  preset,
  eventCode,
  actorName,
  userId,
  actor,
  object,
  action,
  hasExplicitComment = false,
  hasBody,
  hasDetailLines,
  hasInlineDiff,
  hasReplies,
}: ResolveActivityCaseInput): ResolvedActivityCase => {
  const normalized = normalizeActivityEventCode(eventCode);
  const normalizedActor = normalizeActivityEventCode(actor);
  const normalizedObject = normalizeActivityEventCode(object);
  const normalizedAction = normalizeActivityEventCode(action);
  const actorKind = resolveActivityActorKind(actor, actorName, userId, eventCode, object);
  const structuredCardKind = resolveStructuredCardKind(eventCode, hasDetailLines);
  const iconTone = resolveIconTone(eventCode, actorKind);
  const hasCommentEvent = normalized.includes('COMMENT');
  const hasDiffCommentEvent = normalized.includes('DIFF_COMMENT');
  const hasTicketEvent = (
    normalized.includes('TICKET')
    || normalized.includes('TASK')
    || normalized.includes('PROJECT')
    || normalized.includes('ISSUE')
    || normalized.includes('MILESTONE')
  );
  const prefersThreadSurface = hasReplies || hasInlineDiff || isThreadPreset(preset);

  if (!normalized || normalized === 'ACTIVITY') {
    const surface = hasBody || hasDetailLines ? 'card' : 'row';
    return buildResolvedCase({
      type: 'fallback',
      actorKind,
      iconTone,
      surface,
      nodeStyle: resolveNodeStyle(actorKind, surface),
      structuredCardKind,
      collapsePolicy: hasBody ? 'renderedHeight' : 'none',
      footerMode: hasBody ? 'expandLink' : 'none',
      showDetailLines: !structuredCardKind,
    });
  }

  if (
    actorKind === 'system'
    && (
    normalizedActor === 'SYSTEM'
    || normalizedActor === 'SERVICE'
    )
  ) {
    const systemSpecific = isSpecificSystemEvent({
      normalized,
      normalizedObject,
      normalizedAction,
    });
    return buildResolvedCase({
      type: systemSpecific
        ? 'systemSpecific'
        : 'systemGeneral',
      actorKind: 'system',
      iconTone,
      surface: 'row',
      nodeStyle: systemSpecific
        ? 'systemIcon24'
        : 'systemDot',
      showDetailLines: false,
    });
  }

  if (normalizedObject === 'MR') {
    return buildResolvedCase({
      type: 'systemSpecific',
      actorKind,
      iconTone,
      surface: 'row',
      nodeStyle: 'systemIcon24',
      showDetailLines: false,
    });
  }

  if (normalized === 'COMMITS_PUSHED' || normalizedObject === 'COMMIT' || normalizedObject === 'BRANCH') {
    const surface = resolveSurface(preset, { preferThread: prefersThreadSurface });
    return buildResolvedCase({
      type: 'commentCommit',
      actorKind,
      iconTone,
      surface,
      nodeStyle: resolveNodeStyle(actorKind, surface),
      structuredCardKind: surface === 'card' ? 'commit' : null,
      collapsePolicy: hasBody ? 'renderedHeight' : 'none',
      footerMode: surface === 'threadCard'
        ? 'commentSummary'
        : hasBody
          ? 'expandLink'
          : 'none',
      diffMode: hasInlineDiff ? 'fileHeaderTable' : 'none',
      showSummaryInline: false,
      showDetailLines: surface === 'card' && !hasInlineDiff,
    });
  }

  if (normalized.includes('SECURITY') || normalizedObject === 'SECURITY') {
    const surface: ActivitySurface = 'card';
    return buildResolvedCase({
      type: 'commentSecurity',
      actorKind,
      iconTone,
      surface,
      nodeStyle: 'securityAvatar32',
      structuredCardKind: 'security',
      collapsePolicy: hasBody ? 'renderedHeight' : 'none',
      footerMode: hasBody ? 'expandLink' : 'none',
      showSummaryInline: false,
      showDetailLines: false,
    });
  }

  if (normalized.startsWith('PIPELINE_') || normalized === 'PIPELINE_CHANGED' || normalizedObject === 'PIPELINE') {
    const isSystemPipeline = (normalizedActor === 'SYSTEM' || normalizedActor === 'SERVICE') && !hasExplicitComment;
    if (isSystemPipeline) {
      return buildResolvedCase({
        type: 'systemSpecific',
        actorKind: 'system',
        iconTone,
        surface: 'row',
        nodeStyle: 'systemIcon24',
        showDetailLines: false,
      });
    }

    const surface: ActivitySurface = 'card';
    return buildResolvedCase({
      type: 'commentPipeline',
      actorKind,
      iconTone,
      surface,
      nodeStyle: resolveNodeStyle(actorKind, surface),
      structuredCardKind: 'pipeline',
      collapsePolicy: hasBody ? 'renderedHeight' : 'none',
      footerMode: hasBody ? 'expandLink' : 'none',
      showSummaryInline: false,
      showDetailLines: true,
    });
  }

  if (hasTicketEvent || ['TICKET', 'TASK', 'PROJECT', 'ISSUE', 'MILESTONE'].includes(normalizedObject)) {
    const surface: ActivitySurface = 'card';
    return buildResolvedCase({
      type: 'commentTicket',
      actorKind,
      iconTone,
      surface,
      nodeStyle: resolveNodeStyle(actorKind, surface),
      structuredCardKind: structuredCardKind ?? 'generic',
      collapsePolicy: hasBody ? 'renderedHeight' : 'none',
      footerMode: hasBody ? 'expandLink' : 'none',
      showSummaryInline: false,
      showDetailLines: structuredCardKind === null,
    });
  }

  if (hasDiffCommentEvent || normalizedObject === 'DIFF_COMMENT') {
    const surface = resolveSurface(preset, { preferThread: prefersThreadSurface });
    return buildResolvedCase({
      type: 'commentDiffUser',
      actorKind,
      iconTone,
      surface,
      nodeStyle: resolveNodeStyle(actorKind, surface),
      collapsePolicy: hasBody ? 'renderedHeight' : 'none',
      footerMode: surface === 'threadCard'
        ? 'commentSummary'
        : hasBody
          ? 'expandLink'
          : 'none',
      diffMode: hasInlineDiff ? 'fileHeaderTable' : 'none',
      showSummaryInline: false,
      showDetailLines: false,
    });
  }

  if ((hasCommentEvent || normalizedObject === 'COMMENT') && actorKind === 'user') {
    const surface = resolveSurface(preset, { preferThread: prefersThreadSurface });
    return buildResolvedCase({
      type: surface === 'threadCard' ? 'commentMrUser' : 'commentUser',
      actorKind,
      iconTone,
      surface,
      nodeStyle: 'userAvatar32',
      collapsePolicy: hasBody ? 'renderedHeight' : 'none',
      footerMode: surface === 'threadCard'
        ? 'commentSummary'
        : hasBody
          ? 'expandLink'
          : 'none',
      diffMode: hasInlineDiff ? 'fileHeaderTable' : 'none',
      showSummaryInline: false,
      showDetailLines: false,
    });
  }

  if ((hasCommentEvent || normalizedObject === 'COMMENT') && actorKind === 'bot') {
    const surface: ActivitySurface = 'card';
    return buildResolvedCase({
      type: 'systemSpecific',
      actorKind,
      iconTone,
      surface,
      nodeStyle: 'botAvatar32',
      collapsePolicy: hasBody ? 'renderedHeight' : 'none',
      footerMode: hasBody ? 'expandLink' : 'none',
      showSummaryInline: false,
      showDetailLines: false,
    });
  }

  if (actorKind === 'bot' || actorKind === 'security') {
    return buildResolvedCase({
      type: 'systemSpecific',
      actorKind,
      iconTone,
      surface: 'row',
      nodeStyle: 'systemIcon24',
      showDetailLines: false,
    });
  }

  if (
    normalized.includes('MERGE')
    || normalized.includes('APPROVAL')
    || normalized.includes('REJECT')
    || normalized.includes('REBASE')
    || normalized.includes('CONFLICT')
  ) {
    return buildResolvedCase({
      type: 'systemSpecific',
      actorKind,
      iconTone,
      surface: 'row',
      nodeStyle: 'systemIcon24',
      showDetailLines: false,
    });
  }

  const fallbackSurface: ActivitySurface = hasBody || hasDetailLines
    ? 'card'
    : 'row';
  return buildResolvedCase({
    type: 'fallback',
    actorKind,
    iconTone,
    surface: fallbackSurface,
    nodeStyle: resolveNodeStyle(actorKind, fallbackSurface),
    structuredCardKind: fallbackSurface === 'card' ? structuredCardKind : null,
    collapsePolicy: hasBody ? 'renderedHeight' : 'none',
    footerMode: hasBody ? 'expandLink' : 'none',
    diffMode: hasInlineDiff ? 'fileHeaderTable' : 'none',
    showSummaryInline: fallbackSurface === 'row',
    showDetailLines: !structuredCardKind,
  });
};
