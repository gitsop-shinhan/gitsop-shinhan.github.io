import {
  resolveActivityCase,
  type ActivityCollapsePolicy,
  type ActivityDiffMode,
  type ActivityFooterMode,
  type ActivityHeaderActionMode,
  type ActivityIconTone,
  type ActivityNodeStyle,
  type ActivitySurface,
  type ActivityStructuredCardKind,
} from './activity-case-rules.ts';
import {
  normalizeActivityEventCode,
  resolveActivityRenderRule,
  normalizeActivityRenderRuleInput,
} from './activity-render-map.ts';

export type ActivityRenderType = '1a' | '1b' | '1c' | '2a' | '2b' | '2c' | '2d' | '2e';

export type ActivityRenderVariant =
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

type ActivityRenderContext = {
  normalizedInput: ResolveActivityRenderTypeInput;
  resolvedCase: ReturnType<typeof resolveActivityCase>;
  renderType: ActivityRenderType;
  variant: ActivityRenderVariant;
  matchedRule: ReturnType<typeof resolveActivityRenderRule>;
};

export type ResolveActivityRenderTypeInput = Parameters<typeof resolveActivityCase>[0];

export type ActivityRenderLayout = {
  renderType: ActivityRenderType;
  variant: ActivityRenderVariant;
  structuredCardKind: ActivityStructuredCardKind;
  surface: ActivitySurface;
  nodeStyle: ActivityNodeStyle;
  iconTone: ActivityIconTone;
  showSummaryInline: boolean;
  showDetailLines: boolean;
  collapsePolicy: ActivityCollapsePolicy;
  footerMode: ActivityFooterMode;
  diffMode: ActivityDiffMode;
  headerActionMode: ActivityHeaderActionMode;
};

export type ActivitySystemNodeAssetType =
  | 'approved'
  | 'merged'
  | 'pipelineFailed'
  | 'pipelinePassed'
  | 'rejected';

export const normalizeActivityRenderInput = (
  input: ResolveActivityRenderTypeInput,
): ResolveActivityRenderTypeInput => {
  const { kind, ...normalizedInput } = normalizeActivityRenderRuleInput(input);
  void kind;
  return normalizedInput;
};

const isThreadPreset = (preset: ResolveActivityRenderTypeInput['preset']) =>
  preset === 'mrDetail' || preset === 'mrDetailFigma';

const resolveActivityRenderContext = (
  input: ResolveActivityRenderTypeInput,
): ActivityRenderContext | null => {
  const normalizedInput = normalizeActivityRenderInput(input);
  const matchedRule = resolveActivityRenderRule(normalizedInput);

  if (!matchedRule) {
    return null;
  }

  const resolvedCase = resolveActivityCase(normalizedInput);
  const variant = resolveActivityRenderVariantFromContext({
    normalizedInput,
    resolvedCase,
    renderType: matchedRule.renderType,
    matchedRule,
    variant: matchedRule.variant ?? 'systemGeneral',
  });

  return {
    normalizedInput,
    resolvedCase,
    matchedRule,
    renderType: matchedRule.renderType,
    variant,
  };
};

const resolveActivityRenderVariantFromContext = (
  context: ActivityRenderContext,
): ActivityRenderVariant => {
  const {
    matchedRule,
    resolvedCase,
    renderType,
  } = context;

  if (matchedRule?.variant) {
    return matchedRule.variant;
  }

  if (renderType === '2a') {
    return 'commitPush';
  }

  if (renderType === '2b') {
    return 'pipelineChange';
  }

  if (renderType === '2c') {
    return 'securityReview';
  }

  if (renderType === '2d') {
    return 'ticketChange';
  }

  if (renderType === '2e') {
    if (resolvedCase.type === 'commentDiffUser') {
      return 'diffComment';
    }
    if (resolvedCase.type === 'commentMrUser') {
      return 'mrComment';
    }
    return 'userComment';
  }

  if (renderType === '1a') {
    return 'systemGeneral';
  }

  return context.variant;
};

export const resolveActivitySystemNodeAssetType = (
  layout: Pick<ActivityRenderLayout, 'renderType' | 'variant'>,
  eventCode?: string,
): ActivitySystemNodeAssetType | null => {
  if (layout.renderType !== '1b') {
    return null;
  }

  if (layout.variant === 'pipelinePassed') {
    return 'pipelinePassed';
  }

  if (layout.variant === 'pipelineFailed') {
    return 'pipelineFailed';
  }

  if (layout.variant === 'mrMerged') {
    return 'merged';
  }

  if (layout.variant === 'mrRejected') {
    return 'rejected';
  }

  if (layout.variant === 'mrApproval') {
    return 'approved';
  }

  const normalized = normalizeActivityEventCode(eventCode);

  if (normalized.includes('PIPELINE')) {
    if (normalized.includes('SUCCEEDED') || normalized.includes('SUCCESS') || normalized.includes('PASSED')) {
      return 'pipelinePassed';
    }
    if (normalized.includes('FAILED') || normalized.includes('FAIL')) {
      return 'pipelineFailed';
    }
  }

  if (normalized.includes('MERGE') || normalized.includes('MERGED')) {
    return 'merged';
  }

  if (normalized.includes('CONFLICT') || normalized.includes('REJECT')) {
    return 'rejected';
  }

  if (normalized.includes('APPROVAL') || normalized.includes('APPROVED')) {
    return 'approved';
  }

  return null;
};

const resolveActivityStructuredCardKindFromLayout = (
  renderType: ActivityRenderType,
  variant: ActivityRenderVariant,
): ActivityStructuredCardKind => {
  if (renderType === '2a') {
    return 'commit';
  }

  if (renderType === '2b') {
    return 'pipeline';
  }

  if (renderType === '2c') {
    return 'security';
  }

  if (renderType === '2d' && variant === 'ticketChange') {
    return 'ticketStatus';
  }

  return null;
};

const resolveRowLayoutNodeStyle = (renderType: ActivityRenderType): ActivityNodeStyle =>
  renderType === '1a'
    ? 'systemDot'
    : renderType === '1b'
      ? 'systemIcon24'
      : 'botAvatar32';

const resolveRowLayout = (
  renderType: ActivityRenderType,
): Pick<
  ActivityRenderLayout,
  | 'nodeStyle'
  | 'showSummaryInline'
  | 'showDetailLines'
  | 'collapsePolicy'
  | 'footerMode'
  | 'diffMode'
  | 'headerActionMode'
> => ({
  nodeStyle: resolveRowLayoutNodeStyle(renderType),
  showSummaryInline: true,
  showDetailLines: false,
  collapsePolicy: 'none',
  footerMode: 'none',
  diffMode: 'none',
  headerActionMode: 'none',
});

const resolveThreadCardLayout = (
  input: ResolveActivityRenderTypeInput,
  resolvedCase: ActivityRenderContext['resolvedCase'],
  context: Pick<ActivityRenderContext, 'renderType' | 'variant'>,
): Pick<
  ActivityRenderLayout,
  | 'showSummaryInline'
  | 'showDetailLines'
  | 'collapsePolicy'
  | 'footerMode'
  | 'diffMode'
  | 'headerActionMode'
> => ({
  showSummaryInline: false,
  showDetailLines: false,
  collapsePolicy: input.hasBody ? 'renderedHeight' : 'none',
  footerMode: context.renderType === '2e' && (context.variant === 'mrComment' || context.variant === 'diffComment')
    ? input.hasReplies
      ? 'commentSummary'
      : input.hasBody
        ? 'expandLink'
        : 'none'
    : 'commentSummary',
  diffMode: input.hasInlineDiff ? 'fileHeaderTable' : resolvedCase.diffMode,
  headerActionMode: 'outlinedIconButtons',
});

const resolveAiCodeReviewCardLayout = (
  input: ResolveActivityRenderTypeInput,
): Pick<
  ActivityRenderLayout,
  | 'nodeStyle'
  | 'showSummaryInline'
  | 'showDetailLines'
  | 'collapsePolicy'
  | 'footerMode'
  | 'diffMode'
  | 'headerActionMode'
> => ({
  nodeStyle: 'botAvatar32',
  showSummaryInline: false,
  showDetailLines: false,
  collapsePolicy: input.hasBody ? 'renderedHeight' : 'none',
  footerMode: input.hasBody ? 'expandLink' : 'none',
  diffMode: 'none',
  headerActionMode: 'none',
});

export const resolveActivityRenderType = (
  input: ResolveActivityRenderTypeInput,
): ActivityRenderType | null => resolveActivityRenderContext(input)?.renderType ?? null;

export const resolveActivityRenderVariant = (
  input: ResolveActivityRenderTypeInput,
): ActivityRenderVariant | null => resolveActivityRenderContext(input)?.variant ?? null;

export const resolveActivityRenderLayout = (
  input: ResolveActivityRenderTypeInput,
): ActivityRenderLayout | null => {
  const context = resolveActivityRenderContext(input);
  if (!context) {
    return null;
  }
  const { resolvedCase, renderType } = context;
  const { variant } = context;
  const structuredCardKind = resolveActivityStructuredCardKindFromLayout(renderType, variant);
  let surface: ActivitySurface;
  const canUseThreadCard = renderType === '2d'
    || (renderType === '2e' && (variant === 'mrComment' || variant === 'diffComment'));
  const isThreadCard = canUseThreadCard
    && (context.normalizedInput.hasReplies
      || context.normalizedInput.hasInlineDiff
      || isThreadPreset(context.normalizedInput.preset));
  const rowLayout = renderType === '1a' || renderType === '1b'
    ? resolveRowLayout(renderType)
    : null;
  const aiCodeReviewCardLayout = renderType === '1c'
    ? resolveAiCodeReviewCardLayout(input)
    : null;
  const threadCardLayout = isThreadCard
    ? resolveThreadCardLayout(input, resolvedCase, context)
    : null;

  if (renderType === '1a' || renderType === '1b') {
    surface = 'row';
  } else if (renderType === '1c') {
    surface = 'card';
  } else if (renderType === '2a' || renderType === '2b' || renderType === '2c') {
    surface = 'card';
  } else if (isThreadCard) {
    surface = 'threadCard';
  } else {
    surface = resolvedCase.surface;
  }

  return {
    renderType,
    variant,
    structuredCardKind,
    surface,
    nodeStyle: variant === 'securityReview' ? 'securityAvatar32'
      : rowLayout?.nodeStyle ?? aiCodeReviewCardLayout?.nodeStyle ?? resolvedCase.nodeStyle,
    iconTone: resolvedCase.iconTone,
    showSummaryInline: rowLayout?.showSummaryInline
      ?? aiCodeReviewCardLayout?.showSummaryInline
      ?? threadCardLayout?.showSummaryInline
      ?? resolvedCase.showSummaryInline,
    showDetailLines: rowLayout?.showDetailLines
      ?? aiCodeReviewCardLayout?.showDetailLines
      ?? threadCardLayout?.showDetailLines
      ?? resolvedCase.showDetailLines,
    collapsePolicy: rowLayout?.collapsePolicy
      ?? aiCodeReviewCardLayout?.collapsePolicy
      ?? threadCardLayout?.collapsePolicy
      ?? resolvedCase.collapsePolicy,
    footerMode: rowLayout?.footerMode
      ?? aiCodeReviewCardLayout?.footerMode
      ?? threadCardLayout?.footerMode
      ?? resolvedCase.footerMode,
    diffMode: rowLayout?.diffMode
      ?? aiCodeReviewCardLayout?.diffMode
      ?? threadCardLayout?.diffMode
      ?? resolvedCase.diffMode,
    headerActionMode: rowLayout?.headerActionMode
      ?? aiCodeReviewCardLayout?.headerActionMode
      ?? threadCardLayout?.headerActionMode
      ?? (renderType === '2c'
        ? 'outlinedIconButtons'
        : resolvedCase.headerActionMode),
  };
};
