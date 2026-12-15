import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx',
  ),
  'utf8',
);

const indexTsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/index.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/mr-detail-screen.module.css',
  ),
  'utf8',
);

const pluginOptionsSectionMatch = tsx.match(
  /const renderPluginOptionsSection = \(editable: boolean\) => \([\s\S]*?\n  \);/,
);

if (!pluginOptionsSectionMatch) {
  throw new Error('renderPluginOptionsSection block not found');
}

const pluginOptionsSection = pluginOptionsSectionMatch[0];

test('overview tab defines a dedicated main stack class for the figma-aligned desktop rhythm', () => {
  assert.match(tsx, /className=\{styles\.overviewMainStack\}/);
  assert.match(css, /\.overviewMainStack\s*\{/);
});

test('overview tab consolidates sidebar sections into one shared rail shell', () => {
  assert.match(tsx, /const renderSidebarRail = \(/);
  assert.match(tsx, /className=\{styles\.sidebarRail\}/);
  assert.match(css, /\.sidebarRail\s*\{/);
  assert.match(css, /\.sidebarRailSection \+ \.sidebarRailSection\s*\{/);
});

test('activity filter trigger uses the figma-sized trigger shell and local dropdown icon', () => {
  assert.doesNotMatch(tsx, /DownOutlined as AntDownOutlined/);
  assert.match(tsx, /<Button[\s\S]*className=\{styles\.activityFilterTrigger\}/);
  assert.doesNotMatch(tsx, /<Button[\s\S]*className=\{styles\.activityFilterTrigger\}[\s\S]*size="small"/);
  assert.match(tsx, /iconPlacement="end"/);
  assert.match(tsx, /icon=\{<DownOutlinedSvg className=\{styles\.activityFilterTriggerIcon\} \/>\}/);
  assert.match(tsx, /<span className=\{styles\.activityFilterTriggerLabel\}>\{activitySummaryLabel\}<\/span>/);
  assert.match(css, /\.activityFilterTrigger\s*\{[\s\S]*height:\s*36px;[\s\S]*\}/);
  assert.match(css, /\.activityFilterTrigger\s*\{[\s\S]*width:\s*280px;[\s\S]*\}/);
  assert.match(css, /\.activityFilterTrigger\s*\{[\s\S]*background:\s*var\(--mr-detail-surface-elevated\) !important;[\s\S]*\}/);
  assert.match(css, /\.activityFilterTrigger\s*\{[\s\S]*color:\s*var\(--mr-detail-control-text\) !important;[\s\S]*\}/);
  assert.match(css, /\.activityFilterTriggerLabel\s*\{[\s\S]*flex:\s*1 1 auto;[\s\S]*text-align:\s*left;[\s\S]*font-size:\s*14px;[\s\S]*line-height:\s*22px;[\s\S]*\}/);
  assert.match(css, /\.activityFilterTrigger :global\(\.ant-btn-icon\)\s*\{[\s\S]*margin-inline-start:\s*auto;[\s\S]*\}/);
  assert.match(css, /\.activityFilterTriggerIcon\s*\{[\s\S]*width:\s*16px;[\s\S]*height:\s*16px;[\s\S]*\}/);
});

test('overview tab plugin label and description mappings use the approved copy', () => {
  assert.match(tsx, /rinoSec:\s*'RinoBot'/);
  assert.match(tsx, /bxmCheck:\s*'BXM'/);
  assert.match(tsx, /bxmCheck:\s*'detail\.pluginDescApi'/);
});

test('overview tab plugin options use the figma-aligned stacked layout and copy treatment', () => {
  assert.match(tsx, /const PLUGIN_WARNING_I18N_KEY_MAP: Record<string, string> = \{/);
  assert.match(tsx, /aiAssistants:\s*'detail\.pluginWarningAiReview'/);
  assert.doesNotMatch(pluginOptionsSection, /size="small"/);
  assert.match(css, /\.pluginOptionRow\s*\{[\s\S]*flex-direction:\s*column;[\s\S]*gap:\s*8px;[\s\S]*\}/);
  assert.match(css, /\.pluginOptionTitle\s*\{[\s\S]*font-size:\s*14px;[\s\S]*line-height:\s*22px;[\s\S]*\}/);
  assert.match(indexTsx, /--mr-detail-text-description': token\.colorTextDescription \?\? token\.colorTextSecondary,/);
  assert.match(css, /\.pluginOptionDescription\s*\{[\s\S]*font-size:\s*14px;[\s\S]*line-height:\s*22px;[\s\S]*color:\s*var\(--mr-detail-text-description\);[\s\S]*\}/);
  assert.match(css, /\.pluginOptionWarning\s*\{[\s\S]*color:\s*var\(--mr-detail-warning\);[\s\S]*\}/);
});

test('overview tab uses compact security badges and figma-aligned status panel spacing', () => {
  assert.match(tsx, /className=\{styles\.securityOverviewList\}/);
  assert.match(tsx, /className=\{styles\.securitySeverityBadge\}/);
  assert.match(tsx, /const shouldShowSecurityPanel = Boolean\(pluginSettings\?\.rinoSec\);/);
  assert.match(tsx, /!isEditModeOnly && shouldShowSecurityPanel/);
  assert.match(css, /\.securityPanelBody\s*\{[\s\S]*padding:\s*16px 16px 16px 48px;[\s\S]*\}/);
  assert.match(css, /\.approvalEntryRow\s*\{[\s\S]*min-height:\s*80px;[\s\S]*padding:\s*12px 24px;[\s\S]*\}/);
  assert.match(css, /\.approvalDescItem\s*\{[\s\S]*padding:\s*16px 24px;[\s\S]*\}/);
  assert.match(css, /\.mergeBody\s*\{[\s\S]*padding:\s*0 16px 0 48px;[\s\S]*\}/);
  assert.match(css, /\.testApplyRequirementRow\s*\{[\s\S]*padding:\s*16px 16px 16px 52px;[\s\S]*\}/);
});

test('overview tab panels use dedicated semantic color vars instead of shared generic surfaces', () => {
  assert.match(indexTsx, /--mr-detail-panel-header-emphasis-bg':/);
  assert.match(indexTsx, /--mr-detail-panel-header-neutral-bg':/);
  assert.match(indexTsx, /--mr-detail-panel-body-subtle-bg':/);
  assert.match(indexTsx, /--mr-detail-panel-meta-text':/);
  assert.match(indexTsx, /--mr-detail-warning-text':/);
  assert.match(css, /\.securityPanelHead\s*\{[\s\S]*background:\s*var\(--mr-detail-panel-header-emphasis-bg\);[\s\S]*\}/);
  assert.match(css, /\.approvalHead\s*\{[\s\S]*background:\s*var\(--mr-detail-panel-header-neutral-bg\);[\s\S]*\}/);
  assert.match(css, /\.mergeHead\s*\{[\s\S]*background:\s*var\(--mr-detail-panel-header-neutral-bg\);[\s\S]*\}/);
  assert.match(css, /\.testApplySummary\s*\{[\s\S]*background:\s*var\(--mr-detail-panel-header-emphasis-bg\);[\s\S]*\}/);
  assert.match(css, /\.panelMetaText\s*\{[\s\S]*color:\s*var\(--mr-detail-panel-meta-text\);[\s\S]*\}/);
  assert.match(css, /\.testApplySummaryText\s*\{[\s\S]*color:\s*var\(--mr-detail-panel-meta-text\);[\s\S]*\}/);
  assert.match(css, /\.pluginOptionWarning\s*\{[\s\S]*color:\s*var\(--mr-detail-warning-text\);[\s\S]*\}/);
});

test('overview tab panel body copy does not hardcode token.colorTextSecondary inline', () => {
  assert.doesNotMatch(tsx, /approvalDescription[\s\S]*token\.colorTextSecondary/);
  assert.doesNotMatch(tsx, /mergeStatusHint[\s\S]*token\.colorTextSecondary/);
  assert.doesNotMatch(tsx, /mergeDetailText[\s\S]*token\.colorTextSecondary/);
});

test('approval header approve action highlights the activity composer until content is entered', () => {
  assert.match(indexTsx, /const \[showApprovalComposerPrompt,\s*setShowApprovalComposerPrompt\] = useState\(false\);/);
  assert.match(indexTsx, /setShowApprovalComposerPrompt\(true\);[\s\S]*setReviewComposerFocusSignal/);
  assert.match(indexTsx, /if \(nextValue\.trim\(\)\) \{[\s\S]*setShowApprovalComposerPrompt\(false\);/);
  assert.match(indexTsx, /if \(!comment\) \{[\s\S]*setShowApprovalComposerPrompt\(true\);[\s\S]*return;/);
  assert.match(tsx, /approvalComposerPromptActive\?:\s*boolean/);
  assert.match(tsx, /approvalComposerPromptMessage\?:\s*string/);
  assert.match(tsx, /composerErrorActive=\{approvalComposerPromptActive\}/);
  assert.match(indexTsx, /approvalComposerPromptMessage=\{t\('detail\.approvalCommentRequired'\)\}/);
});

test('security panel uses a defined root shell class so radius and background are clipped correctly', () => {
  assert.match(tsx, /className=\{`\$\{styles\.statusPanel\} \$\{styles\.securityPanel\}`\}/);
  assert.match(indexTsx, /--mr-detail-panel-body-subtle-bg': token\.colorBgBase \?\? token\.colorWhite \?\? token\.colorBgContainer,/);
  assert.match(css, /\.statusPanel\s*\{[\s\S]*background:\s*transparent;[\s\S]*\}/);
  assert.match(css, /\.securityPanel\s*\{[\s\S]*background:\s*var\(--mr-detail-panel-body-subtle-bg\);[\s\S]*\}/);
});

test('overview panels connect approval and merge only when the merge panel is rendered', () => {
  assert.match(tsx, /const approvalPanelSequenceItemClassName = showMergeStatusPanel/);
  assert.match(
    tsx,
    /showMergeStatusPanel\s*\?\s*`\$\{styles\.panelSequenceItem\} \$\{styles\.panelSequenceItemConnected\}`\s*:\s*styles\.panelSequenceItem/,
  );
  assert.match(css, /\.panelSequence\s*\{/);
  assert.match(css, /\.panelSequenceItemConnected::after\s*\{/);
});

test('security panel header uses the shared local Rino icon for both pending and completed states', () => {
  const securityIconBlock = tsx.match(/const SecurityPanelIcon = \(\) => \([\s\S]*?\n\);/);

  assert.ok(securityIconBlock, 'SecurityPanelIcon block should exist');

  const iconSource = securityIconBlock[0];

  assert.match(tsx, /import ShiIconRinoAvatar24Svg from '@\/assets\/icons\/hddn\/ShiIconRinoAvatar24\.svg';/);
  assert.match(tsx, /const SecurityPanelIcon = \(\) => \(/);
  assert.match(tsx, /<SecurityPanelIcon \/>\s*\n\s*<Flex gap=\{12\} align="center">/);
  assert.match(iconSource, /width:\s*24,/);
  assert.match(iconSource, /height:\s*24,/);
  assert.match(iconSource, /boxShadow:\s*'none',/);
  assert.match(iconSource, /lineHeight:\s*0,/);
  assert.match(iconSource, /<ShiIconRinoAvatar24Svg aria-hidden="true" style=\{\{ width:\s*24,\s*height:\s*24,\s*display:\s*'block' \}\} \/>/);
  assert.doesNotMatch(iconSource, /backgroundColor:/);
  assert.doesNotMatch(iconSource, /border:/);
  assert.doesNotMatch(iconSource, /<Avatar/);
  assert.doesNotMatch(tsx, /<InfoCircleOutlined style=\{\{ color: token\.colorPrimary, fontSize: 22 \}\} \/>/);
  assert.doesNotMatch(tsx, /<PipelineStatusIcon status="pending" \/>/);
});

test('approval panel uses state-specific figma header icons and colorful state tags', () => {
  assert.match(tsx, /import CheckOutlinedSvg from '@\/assets\/icons\/hddn\/CheckOutlined\.svg';/);
  assert.match(tsx, /import CloseOutlinedSvg from '@\/assets\/icons\/hddn\/CloseOutlined\.svg';/);
  assert.match(tsx, /import DownOutlinedSvg from '@\/assets\/icons\/hddn\/DownOutlined\.svg';/);
  assert.match(tsx, /import ShiIconUserCheckSvg from '@\/assets\/icons\/hddn\/ShiIconUserCheck\.svg';/);
  assert.match(tsx, /import UpOutlinedSvg from '@\/assets\/icons\/hddn\/UpOutlined\.svg';/);
  assert.match(tsx, /import ProfileAvatar from '@\/components\/common\/profile-avatar';/);
  assert.match(tsx, /const ApprovalPanelHeaderIcon = \(\{[\s\S]*approvalPanelState[\s\S]*\}\) => \{/);
  assert.match(tsx, /approvalPanelState === 'approvedBeforeMerge' \|\| approvalPanelState === 'approvedAfterMerge'/);
  assert.match(tsx, /<CheckOutlinedSvg className=\{`\$\{styles\.approvalHeadIcon\} \$\{styles\.approvalHeadIconApproved\}`\} \/>/);
  assert.match(tsx, /approvalPanelState === 'rejected'/);
  assert.match(tsx, /<CloseOutlinedSvg className=\{`\$\{styles\.approvalHeadIcon\} \$\{styles\.approvalHeadIconRejected\}`\} \/>/);
  assert.match(tsx, /<ShiIconUserCheckSvg className=\{`\$\{styles\.approvalHeadIcon\} \$\{styles\.approvalHeadIconPending\}`\} \/>/);
  assert.match(tsx, /<ApprovalPanelHeaderIcon approvalPanelState=\{approvalPanelState\} \/>/);
  assert.match(tsx, /className=\{styles\.approvalHeadTitle\}/);
  assert.match(tsx, /className=\{styles\.approvalEntryMain\}/);
  assert.match(tsx, /className=\{styles\.approvalEntryIdentity\}/);
  assert.match(tsx, /<ProfileAvatar name=\{entry\.name\} avatarSrc=\{entry\.avatarUrl\} size=\{36\} className=\{styles\.approvalEntryAvatar\} \/>/);
  assert.match(tsx, /className=\{\[\s*styles\.approvalStatusTag,/);
  assert.match(tsx, /icon=\{isApprovalCollapsed \? <DownOutlinedSvg className=\{styles\.approvalCollapseIcon\} \/> : <UpOutlinedSvg className=\{styles\.approvalCollapseIcon\} \/>\}/);
  assert.match(tsx, /className=\{\[\s*styles\.approvalHead,\s*isApprovalCollapsed \? styles\.approvalHeadCollapsed : null,\s*\]\.filter\(Boolean\)\.join\(' '\)\}/);
  assert.doesNotMatch(tsx, /const renderApprovalEntryIcon = \(entry: ApprovalEntryView\) => \{/);
  assert.match(css, /\.approvalHeadTitle\s*\{[\s\S]*gap:\s*12px;[\s\S]*padding:\s*4px 0;[\s\S]*\}/);
  assert.match(css, /\.approvalCollapseIcon\s*\{[\s\S]*width:\s*16px;[\s\S]*height:\s*16px;[\s\S]*\}/);
  assert.match(css, /\.approvalHeadCollapsed\s*\{[\s\S]*border-bottom:\s*none;[\s\S]*\}/);
  assert.match(css, /\.approvalEntryRow\s*\{[\s\S]*min-height:\s*80px;[\s\S]*padding:\s*12px 24px;[\s\S]*\}/);
  assert.match(css, /\.approvalEntryMain\s*\{[\s\S]*gap:\s*16px;[\s\S]*\}/);
  assert.match(css, /\.approvalEntryIdentity\s*\{[\s\S]*gap:\s*8px;[\s\S]*\}/);
  assert.match(css, /\.approvalEntryAvatar\s*\{[\s\S]*width:\s*36px;[\s\S]*height:\s*36px;[\s\S]*\}/);
  assert.match(css, /\.approvalStatusTagPending\s*\{[\s\S]*background:\s*var\(--ant-gold-2\);[\s\S]*\}/);
  assert.match(css, /\.approvalStatusTagApproved\s*\{[\s\S]*background:\s*var\(--ant-green-2\);[\s\S]*\}/);
  assert.match(css, /\.approvalStatusTagRejected\s*\{[\s\S]*background:\s*var\(--ant-red-2\);[\s\S]*\}/);
});

test('merge blocked states use the figma blocked status icon instead of ad-hoc close or failed pipeline icons', () => {
  assert.match(tsx, /import ShiIconStatusBlockedSvg from '@\/assets\/icons\/hddn\/ShiIconStatusBlocked\.svg';/);
  assert.match(tsx, /const MergeBlockedStatusIcon = \(\) => \(/);
  assert.match(tsx, /<ShiIconStatusBlockedSvg className=\{styles\.mergeBlockedStatusIcon\} \/>/);
  assert.doesNotMatch(tsx, /<CloseCircleOutlined style=\{\{ color: token\.colorError, fontSize: 22 \}\} \/>/);
  assert.doesNotMatch(tsx, /<PipelineStatusIcon status="failed" \/>/);
  assert.match(css, /\.mergeBlockedStatusIcon\s*\{[\s\S]*width:\s*24px;[\s\S]*height:\s*24px;[\s\S]*\}/);
});

test('merge rebase-needed state uses the figma complete status icon instead of the pipeline success icon', () => {
  const mergeIconBranch = tsx.match(
    /mergePanelState === 'blocked'[\s\S]*?: mergePanelState === 'merged'[\s\S]*?: mergePanelState === 'rebase'[\s\S]*?: \([\s\S]*?\)/,
  );

  assert.ok(mergeIconBranch, 'merge icon branch should exist');

  const mergeIconSource = mergeIconBranch[0];

  assert.match(tsx, /import ShiIconStatusCompleteSvg from '@\/assets\/icons\/hddn\/ShiIconStatusComplete\.svg';/);
  assert.match(tsx, /const MergeCompleteStatusIcon = \(\) => \(/);
  assert.match(tsx, /<ShiIconStatusCompleteSvg className=\{styles\.mergeCompleteStatusIcon\} \/>/);
  assert.match(
    mergeIconSource,
    /mergePanelState === 'rebase' \? \(\s*<MergeCompleteStatusIcon \/>\s*\) : \(\s*<PipelineStatusIcon status="success" \/>\s*\)/,
  );
  assert.match(css, /\.mergeCompleteStatusIcon\s*\{[\s\S]*width:\s*24px;[\s\S]*height:\s*24px;[\s\S]*\}/);
});

test('merge merged state uses the figma merged status icon instead of MergeOutlined', () => {
  const mergeIconBranch = tsx.match(
    /mergePanelState === 'blocked'[\s\S]*?: mergePanelState === 'merged'[\s\S]*?: mergePanelState === 'rebase'[\s\S]*?: \([\s\S]*?\)/,
  );

  assert.ok(mergeIconBranch, 'merge icon branch should exist');

  const mergeIconSource = mergeIconBranch[0];

  assert.match(tsx, /import ShiIconStatusMergedSvg from '@\/assets\/icons\/hddn\/ShiIconStatusMerged\.svg';/);
  assert.match(tsx, /const MergeMergedStatusIcon = \(\) => \(/);
  assert.match(tsx, /<ShiIconStatusMergedSvg className=\{styles\.mergeMergedStatusIcon\} \/>/);
  assert.match(mergeIconSource, /mergePanelState === 'merged' \? \(\s*<MergeMergedStatusIcon \/>\s*\)/);
  assert.doesNotMatch(mergeIconSource, /mergePanelState === 'merged'[\s\S]*<MergeOutlined/);
  assert.match(css, /\.mergeMergedStatusIcon\s*\{[\s\S]*width:\s*24px;[\s\S]*height:\s*24px;[\s\S]*\}/);
});
