import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/review-thread-list.module.css'),
  'utf8',
);

const componentSource = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/index.tsx'),
  'utf8',
);

test('panel-style activities keep an 8px vertical inset around the card body', () => {
  assert.match(cssSource, /\.activityBodyPanel\s*\{/);
  assert.match(cssSource, /padding-top:\s*8px;/);
  assert.match(cssSource, /padding-bottom:\s*8px;/);
  assert.match(componentSource, /styles\.activityBodyPanel/);
});

test('mr detail activity bottom composer keeps an 80px visual gap from the last activity panel', () => {
  assert.match(componentSource, /const bottomComposerClassName = mode === 'activity' && isMrDetailFigmaPreset/);
  assert.match(componentSource, /styles\.activityBottomComposer/);
  assert.match(componentSource, /<div ref=\{bottomComposerRef\} className=\{bottomComposerClassName\}>/);
  assert.match(
    cssSource,
    /\.activityBottomComposer\s*\{[\s\S]*margin-top:\s*72px;[\s\S]*\}/,
  );
});

test('mr detail activity composer keeps a 12px gap between the editor and the button row by rendering the counter inside the footer', () => {
  assert.match(componentSource, /className=\{styles\.mrDetailComposerFooter\}/);
  assert.match(componentSource, /styles\.mrDetailComposerCounter/);
  assert.match(
    componentSource,
    /className=\{\[\s*styles\.draftCounter,\s*styles\.mrDetailComposerCounter,/,
  );
  assert.match(cssSource, /\.mrDetailComposer\s*\{[\s\S]*gap:\s*12px;[\s\S]*\}/);
  assert.match(cssSource, /\.mrDetailComposerFooter\s*\{/);
  assert.match(cssSource, /\.mrDetailComposerCounter\s*\{/);
});

test('mr detail activity composer can show the approval prompt error state below the editor', () => {
  assert.match(componentSource, /composerErrorActive\?:\s*boolean/);
  assert.match(componentSource, /composerErrorMessage\?:\s*string/);
  assert.match(componentSource, /styles\.composerEditorShell/);
  assert.match(componentSource, /styles\.composerEditorShellError/);
  assert.match(componentSource, /styles\.composerValidationMessage/);
  assert.match(componentSource, /styles\.composerValidationMessageActive/);
  assert.match(
    cssSource,
    /\.composerEditorShellError\s*\{[\s\S]*border:\s*1px solid var\(--activity-color-error/,
  );
  assert.doesNotMatch(
    cssSource,
    /\.composerEditorShellError :global\(\.ck\.ck-sticky-panel__content\)[\s\S]*border-color:\s*var\(--activity-color-error/,
  );
  assert.doesNotMatch(
    cssSource,
    /\.composerEditorShellError :global\(\.ck\.ck-editor__main > \.ck-editor__editable\)[\s\S]*border-color:\s*var\(--activity-color-error/,
  );
  assert.match(cssSource, /\.composerValidationMessage\s*\{[\s\S]*color:\s*var\(--activity-color-error/);
  assert.match(cssSource, /\.composerValidationMessageActive \+ \.mrDetailComposerFooter\s*\{[\s\S]*margin-top:\s*0;/);
});

test('comment panels keep a white header and a subtle gray body', () => {
  assert.match(
    componentSource,
    /'--activity-color-bg-container': token\.colorBgBase \?\? token\.colorWhite \?\? token\.colorBgContainer/,
  );
  assert.match(
    cssSource,
    /\.activityRootCommentHeader\s*\{[\s\S]*background:\s*var\(--activity-color-bg-container\);/,
  );
  assert.match(
    cssSource,
    /\.activityCommentPanel\s*\{[\s\S]*background:\s*var\(--activity-color-bg-subtle\);/,
  );
  assert.match(
    cssSource,
    /\.activityRootCommentBody\s*\{[\s\S]*background:\s*var\(--activity-color-bg-subtle\);/,
  );
});

test('expanded diff-comment threads render code metadata in the outer shell and keep body/replies on white surfaces', () => {
  assert.match(componentSource, /shouldShowCommentSummaryFooter && !options\.isCollapsed\s*\?\s*styles\.activityPanelFooterCommentSummaryExpanded/);
  assert.match(
    cssSource,
    /\.activityPanelFooterCommentSummaryExpanded\s*\{[\s\S]*background:\s*var\(--activity-color-bg-subtle\);[\s\S]*border-bottom:\s*1px solid var\(--activity-color-border-secondary\);/,
  );
  assert.match(
    cssSource,
    /\.activityDiffWrap\s*\{[\s\S]*background:\s*var\(--activity-color-bg-subtle\);/,
  );
  assert.match(
    cssSource,
    /\.activityDiffWrap\s*\{[\s\S]*border-bottom:\s*1px solid var\(--activity-color-border-secondary\);/,
  );
  assert.match(
    cssSource,
    /\.activityRootCommentContent\s*\{[\s\S]*background:\s*var\(--activity-color-bg-container\);/,
  );
  assert.match(
    cssSource,
    /\.activityRootCommentBody\s*\{[\s\S]*background:\s*var\(--activity-color-bg-container\);/,
  );
  assert.match(
    cssSource,
    /\.activityCommentItem\s*\{[\s\S]*background:\s*var\(--activity-color-bg-container\);/,
  );
  assert.match(
    cssSource,
    /\.activityCommentReplies\s*\{[\s\S]*border-top:\s*1px solid var\(--activity-color-border-secondary\);/,
  );
  assert.match(componentSource, /showHeader=\{false\}/);
  assert.match(componentSource, /showCount:\s*false/);
});

test('activity comment panels do not render reply buttons outside changes tab', () => {
  assert.doesNotMatch(
    componentSource,
    /renderActivityActionButton\('reply', <MessageOutlined \/>/,
  );
});

test('security cards render zero-count severity badges instead of a plain fallback string', () => {
  assert.match(componentSource, /const emptySecurityBadges = \[/);
  assert.match(componentSource, /cardKind === 'security' && renderedSecurityBadges\.map/);
  assert.doesNotMatch(
    componentSource,
    /cardKind === 'security' && securityBadges\.length === 0 && securitySummary/,
  );
  assert.doesNotMatch(componentSource, /onActivitySecurityActionClick/);
  assert.doesNotMatch(componentSource, /viewSecurityResult/);
  assert.doesNotMatch(cssSource, /\.activitySecurityAction\s*\{/);
});

test('panel headers render time inline after the summary instead of pinning it to the far right', () => {
  assert.match(cssSource, /\.activityRootCommentHeaderMeta\s*\{/);
  assert.match(cssSource, /\.activityRootCommentHeaderMeta\s*\{[\s\S]*gap:\s*8px;/);
  assert.match(cssSource, /\.activityHeadlineMeta\s*\{/);
  assert.match(cssSource, /\.activityHeadlineMeta\s*\{[\s\S]*gap:\s*8px;/);
  assert.match(cssSource, /\.activityRootCommentAuthor\s*\{/);
  assert.match(
    cssSource,
    /\.activityRootCommentAuthor\s*\{[\s\S]*font-size:\s*14px(?:\s*!important)?;[\s\S]*font-weight:\s*600(?:\s*!important)?;/,
  );
  assert.match(
    cssSource,
    /\.activityRootCommentSummary\s*\{[\s\S]*font-size:\s*14px(?:\s*!important)?;[\s\S]*line-height:\s*22px(?:\s*!important)?;/,
  );
  assert.match(
    cssSource,
    /\.activityTimeLabel\s*\{[\s\S]*font-size:\s*12px(?:\s*!important)?;[\s\S]*line-height:\s*20px(?:\s*!important)?;[\s\S]*font-weight:\s*400(?:\s*!important)?;/,
  );
  assert.match(
    componentSource,
    /<div className=\{styles\.activityRootCommentHeaderMeta\}>[\s\S]*styles\.activityRootCommentAuthor[\s\S]*styles\.activityRootCommentSummary[\s\S]*styles\.activityTimeLabel[\s\S]*<\/div>/,
  );
  assert.match(
    componentSource,
    /<div className=\{styles\.activityHeadlineMeta\}>[\s\S]*styles\.activitySummaryInline[\s\S]*styles\.activityTimeLabel[\s\S]*<\/div>/,
  );
  const actionBlockMatch = componentSource.match(
    /<div className=\{styles\.activityRootCommentHeaderActions\}>[\s\S]*?<\/div>/,
  );
  assert.ok(actionBlockMatch);
  assert.doesNotMatch(actionBlockMatch[0], /styles\.activityTimeLabel/);
});

test('collapsed multi-reply comment footers reuse the dedicated 2e visual variant across comment-summary threads', () => {
  assert.match(
    cssSource,
    /\.activityPanelFooterCommentSummaryCollapsed\s*\{[\s\S]*background:\s*var\(--activity-color-bg-subtle\);/,
  );
  assert.match(
    cssSource,
    /\.activityPanelFooterCommentSummaryCollapsed\s*\{[\s\S]*justify-content:\s*flex-start;/,
  );
  assert.match(componentSource, /buildActivityFooterParticipants\(replyReviews\)/);
  assert.match(componentSource, /variant:\s*isCollapsedMultiReplyCommentSummary \? 'collapsedCommentThread' : 'default'/);
  assert.match(
    componentSource,
    /const isCollapsedMultiReplyCommentSummary =\s*options\.isCollapsed\s*&& replyReviews\.length > 0;/,
  );
  assert.doesNotMatch(
    componentSource,
    /layout\.renderType === '2e'/,
  );
  assert.match(componentSource, /const visibleParticipants = options\.variant === 'collapsedCommentThread'/);
  assert.match(componentSource, /const replySummaryCount = Math\.max\(0, thread\.reviews\.length - 1\);/);
  assert.match(componentSource, /const commentSummaryCountLabel = `\$\{replySummaryCount\}개의 코멘트`;/);
  assert.match(componentSource, /<span className=\{styles\.activityPanelFooterOverflowText\}>\s*\+\{hiddenParticipantCount\}\s*<\/span>/);
  assert.match(
    cssSource,
    /\.activityPanelFooterAvatarCommentSummaryCollapsed\s*\{[\s\S]*width:\s*24px(?:\s*!important)?;[\s\S]*height:\s*24px(?:\s*!important)?;[\s\S]*z-index:\s*1;/,
  );
  assert.match(cssSource, /\.activityPanelFooterOverflowCommentSummaryCollapsed\s*\{[\s\S]*width:\s*24px;/);
  assert.match(cssSource, /\.activityPanelFooterOverflowCommentSummaryCollapsed\s*\{[\s\S]*padding:\s*0;/);
  assert.match(
    cssSource,
    /\.activityPanelFooterOverflowCommentSummaryCollapsed\s*\{[\s\S]*line-height:\s*1;/,
  );
  assert.match(
    cssSource,
    /\.activityPanelFooterOverflowCommentSummaryCollapsed\s*\{[\s\S]*box-sizing:\s*border-box;/,
  );
  assert.match(
    cssSource,
    /\.activityPanelFooterOverflowText\s*\{[\s\S]*display:\s*inline-block;/,
  );
  assert.match(
    cssSource,
    /\.activityPanelFooterOverflowText\s*\{[\s\S]*transform:\s*translateY\(1px\);/,
  );
  assert.match(
    componentSource,
    /'--activity-color-avatar-placeholder': resolveSolidColor\(/,
  );
  assert.match(
    cssSource,
    /\.activityPanelFooterOverflowCommentSummaryCollapsed\s*\{[\s\S]*background:\s*var\(--activity-color-avatar-placeholder\);[\s\S]*z-index:\s*2;/,
  );
});

test('activity body collapse threshold is 400px', () => {
  assert.match(componentSource, /const ACTIVITY_BODY_COLLAPSE_MAX_HEIGHT_PX = 400;/);
  assert.match(
    componentSource,
    /updateActivityBodyOverflow\(\s*key,\s*node\.scrollHeight > ACTIVITY_BODY_COLLAPSE_MAX_HEIGHT_PX,\s*\);/,
  );
  assert.match(
    cssSource,
    /\.activityRootCommentBodyCollapsed\s*\{[\s\S]*padding-bottom:\s*0;/,
  );
});

test('single-comment thread cards use body overflow collapse instead of collapsing the full thread', () => {
  assert.match(
    componentSource,
    /const canCollapseDetailedCommentContent =\s*shouldRenderDetailedCommentPanel\s*&& rootActivityLayout\?\.renderType === '2e'\s*&& thread\.reviews\.length > 1;/,
  );
  assert.match(
    componentSource,
    /const isCollapsed = isThreadCollapsed\(\s*thread\.id,\s*\(rootActivityLayout\?\.renderType === '2e'\s*&& rootActivityLayout\?\.footerMode === 'commentSummary'\s*&& thread\.reviews\.length > 1\)\s*\|\|\s*collapseBodyByHeight,\s*\);/,
  );
});

test('review thread list centers the full-page activity empty state without relying on viewport height', () => {
  assert.match(componentSource, /emptyStateLayout\?: 'default' \| 'centered';/);
  assert.match(componentSource, /const isCenteredEmptyState = showEmpty && emptyStateLayout === 'centered';/);
  assert.match(
    componentSource,
    /<div className=\{isCenteredEmptyState \? styles\.emptyStateCentered : undefined\}>\s*<Empty image=\{\(<RepositoryEmptyStateImage \/>\)\} description=\{resolvedEmptyMessage\} \/>\s*<\/div>/,
  );
  assert.match(
    cssSource,
    /\.emptyStateCentered\s*\{[\s\S]*min-height:\s*320px;[\s\S]*display:\s*flex;[\s\S]*align-items:\s*center;[\s\S]*justify-content:\s*center;/,
  );
  assert.doesNotMatch(cssSource, /\.emptyStateCentered\s*\{[\s\S]*100dvh/);
});

test('activity headers use only template summaries without fallback text sources', () => {
  const summaryFunctionMatch = componentSource.match(
    /const resolveActivitySummaryText = \(review: ReviewThread\['reviews'\]\[number\]\) => \{([\s\S]*?)\n  \};/,
  );
  assert.ok(summaryFunctionMatch);
  assert.match(summaryFunctionMatch[1], /const fromTemplate = resolveActivityTemplateText\(review, 'summaryKey'\)\.trim\(\);/);
  assert.match(summaryFunctionMatch[1], /return fromTemplate;/);
  assert.doesNotMatch(summaryFunctionMatch[1], /explicitSummary/);
  assert.doesNotMatch(summaryFunctionMatch[1], /parseActivityComment/);
  assert.doesNotMatch(summaryFunctionMatch[1], /resolveActivityEventLabel/);
  assert.doesNotMatch(summaryFunctionMatch[1], /'Activity'/);
});
