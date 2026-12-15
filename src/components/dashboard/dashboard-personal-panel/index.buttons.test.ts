import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/index.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/dashboard-personal-panel.module.css'),
  'utf8',
);

const koMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
) as typeof import('../../../../messages/en.json');

const enMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/en.json'), 'utf8'),
) as typeof import('../../../../messages/en.json');

test('forest header buttons follow the figma button structure', () => {
  assert.match(source, /BellOutlined/);
  assert.match(source, /icon=\{<BellOutlined \/>\}/);
  assert.match(source, /className=\{joinClassNames\(styles\.headerActionButton, styles\.headerSwitchButton\)\}/);
  assert.match(source, /const FOREST_SWITCH_BUTTON_ICON_SRC = sitePath\('\/assets\/images\/my-forest\/forest-switch-button-icon\.svg'\);/);
  assert.match(source, /src=\{FOREST_SWITCH_BUTTON_ICON_SRC\}/);
  assert.match(source, /className=\{styles\.switchButtonIconWrap\}/);

  const noticeIndex = source.indexOf('{resolvedNoticeLabel}');
  const switchIndex = source.indexOf('{resolvedSwitchLabel}');
  assert.ok(noticeIndex >= 0 && switchIndex >= 0 && noticeIndex < switchIndex);
});

test('forest header button styles include the figma accent state', () => {
  const headerActionsBlock = css.match(/\.headerActions\s*\{[^}]+\}/)?.[0] ?? '';
  const switchButtonBlock = css.match(/\.headerSwitchButton\s*\{[^}]+\}/)?.[0] ?? '';
  const iconWrapBlock = css.match(/\.switchButtonIconWrap\s*\{[^}]+\}/)?.[0] ?? '';
  const iconBlock = css.match(/\.switchButtonIcon\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(headerActionsBlock, /gap:\s*8px;/);
  assert.match(switchButtonBlock, /background:\s*var\(--forest-switch-button-bg\)/);
  assert.match(switchButtonBlock, /border-color:\s*var\(--forest-switch-button-border\)/);
  assert.match(iconWrapBlock, /width:\s*16px;/);
  assert.match(iconWrapBlock, /height:\s*16px;/);
  assert.match(iconWrapBlock, /display:\s*inline-block;/);
  assert.match(iconBlock, /object-fit:\s*contain;/);
});

test('forest switch label matches figma copy', () => {
  assert.equal(koMessages.dashboard.forest.switch, '숲 가꾸기');
  const { forest } = enMessages.dashboard;
  assert.equal(forest.title, 'My Stats');
  assert.equal(forest.switch, 'Forest View');
  assert.equal(forest.notice, 'Notice');
  assert.equal(forest.noticeModal.title, 'Notice');
  assert.equal(forest.gamification.pointStatusLabel, 'Stat View');
});

test('dashboard personal panel toggles between forest and gamification views', () => {
  assert.match(source, /useState<DashboardPersonalPanelViewKey>/);
  assert.match(source, /previous === 'forest' \? 'gamification' : 'forest'/);
  assert.match(source, /<DashboardPersonalPanelGamificationViewWithActions[\s\S]+actions=\{gameCanvasActions\}[\s\S]+dailyStats=\{gamificationQuery\.data \?\? \[\]\}[\s\S]+targetQuarter=\{period\.quarter\}[\s\S]+targetYear=\{period\.year\}/);
  assert.match(source, /const gameCanvasActions: GameCanvasActions = \{/);
  assert.match(source, /queryKey: \['dashboardPersonalPanel', 'gamification', userId \?\? '', period\.year\]/);
  assert.match(source, /loadGamificationDailyStats/);
  assert.match(source, /dailyStats=\{gamificationQuery\.data \?\? \[\]\}/);
  assert.match(source, /onSelectNotice:\s*\(\)\s*=>\s*\{\s*setNoticeModalOpen\(true\);/);
  assert.match(source, /onSelectMergeRequest:\s*\(\)\s*=>\s*\{\s*resolvedActions\.goToMergeRequests\?\.\(\);/);
  assert.match(source, /onSelectGit:\s*\(\)\s*=>\s*\{\s*resolvedActions\.goToRepositories\?\.\(\);/);

  const panelGamificationBlock = css.match(/\.panelGamification\s*\{[^}]+\}/)?.[0] ?? '';
  const gamificationStageBlock = css.match(/\.gamificationStage\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(panelGamificationBlock, /padding:\s*0;/);
  assert.match(gamificationStageBlock, /justify-content:\s*center;/);
  assert.match(gamificationStageBlock, /width:\s*100%;/);
  assert.match(gamificationStageBlock, /height:\s*100%;/);
});

test('gamification header uses the tobe control layout', () => {
  assert.match(source, /QuestionCircleOutlined/);
  assert.match(source, /styles\.gamificationHeader/);
  assert.match(source, /styles\.gamificationHeaderTitleGroup/);
  assert.match(source, /styles\.gamificationHelpButton/);
  assert.match(source, /styles\.gamificationQuarterButton/);
  assert.match(source, /styles\.gamificationHeaderPrimaryActions/);
  assert.match(source, /styles\.gamificationPointButton/);
  assert.match(source, /onShiftQuarter:\s*\(delta: number\) => void/);
  assert.match(source, /onShiftQuarter\(-1\)/);
  assert.match(source, /onShiftQuarter\(1\)/);
  assert.match(source, /<GameCanvas actions=\{actions\} dailyStats=\{dailyStats\} targetQuarter=\{targetQuarter\} targetYear=\{targetYear\} \/>/);
  assert.match(source, /targetQuarter=\{period\.quarter\}/);
  assert.match(source, /targetYear=\{period\.year\}/);
  assert.match(source, /tDashboard\('forest\.gamification\.pointStatusLabel'\)/);
  assert.match(source, /<DashboardPersonalPanelGamificationHeader[\s\S]+onToggleView=\{onToggleView\}/);
  assert.match(source, /<DashboardPersonalPanelGamificationHeader[\s\S]+targetYear=\{period\.year\}/);
  assert.match(source, /<DashboardPersonalPanelGamificationHeader[\s\S]+onShiftQuarter=\{\(delta\) => \{\s*handleChangeQuarter\(delta\);/);
  assert.match(source, /className=\{joinClassNames\(styles\.headerActionButton, styles\.gamificationPointButton\)\}[\s\S]+onClick=\{onToggleView\}/);

  const gamificationHeaderBlock = css.match(/\.gamificationHeader\s*\{[^}]+\}/)?.[0] ?? '';
  const titleGroupBlock = css.match(/\.gamificationHeaderTitleGroup\s*\{[^}]+\}/)?.[0] ?? '';
  const quarterButtonBlock = css.match(/\.gamificationQuarterButton\s*\{[^}]+\}/)?.[0] ?? '';
  const pointButtonBlock = css.match(/\.gamificationPointButton\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(gamificationHeaderBlock, /justify-content:\s*space-between;/);
  assert.match(gamificationHeaderBlock, /padding:\s*20px 24px;/);
  assert.match(titleGroupBlock, /gap:\s*12px;/);
  assert.match(quarterButtonBlock, /height:\s*36px/);
  assert.match(quarterButtonBlock, /padding-inline:\s*12px/);
  assert.match(pointButtonBlock, /background:\s*var\(--color-bg-layout\)/);
});

test('gamification tutorial overlay shell is available from the help button', () => {
  assert.match(source, /useState\(initialTutorialOpen \?\? false\)/);
  assert.match(source, /onClick=\{\(\) => \{\s*onOpenTutorial\(\);/);
  assert.match(source, /onOpenTutorial=\{\(\) => \{\s*setTutorialStep\(0\);\s*setTutorialOpen\(true\);/);
  const tutorial = enMessages.dashboard.forest.gamification.tutorial;
  const korean = koMessages.dashboard.forest.gamification.tutorial;
  for (const key of ['movement', 'score', 'growth', 'activity', 'quickLink'] as const) {
    assert.deepEqual(Object.keys(tutorial[key]), Object.keys(korean[key]));
    assert.ok(tutorial[key].title && tutorial[key].firstLine && tutorial[key].secondLine);
    assert.doesNotMatch(JSON.stringify(tutorial[key]), /[가-힣]/);
  }
  assert.match(source, /tutorialPreviousButton/);
  assert.match(source, /tutorialFooterActions/);
  assert.equal(tutorial.done, 'Done');
  assert.match(source, /styles\.tutorialOverlay/);
  assert.match(source, /styles\.tutorialCard/);
  assert.match(source, /styles\.tutorialStage/);
  assert.match(source, /styles\.tutorialCloseButton/);
  assert.match(source, /styles\.tutorialIndicatorActive/);
  assert.match(source, /styles\.tutorialNextButton/);
  assert.match(source, /styles\.tutorialDescriptionList/);
  assert.match(source, /useTranslations\('dashboard\.forest\.gamification\.tutorial'\)/);

  const overlayBlock = css.match(/\.tutorialOverlay\s*\{[^}]+\}/)?.[0] ?? '';
  const cardBlock = css.match(/\.tutorialCard\s*\{[^}]+\}/)?.[0] ?? '';
  const stageBlock = css.match(/\.tutorialStage\s*\{[^}]+\}/)?.[0] ?? '';
  const textBlock = css.match(/\.tutorialTextBlock\s*\{[^}]+\}/)?.[0] ?? '';
  const descriptionListBlock = css.match(/\.tutorialDescriptionList\s*\{[^}]+\}/)?.[0] ?? '';
  const footerActionsBlock = css.match(/\.tutorialFooterActions\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(overlayBlock, /position:\s*absolute;/);
  assert.match(overlayBlock, /inset:\s*0;/);
  assert.match(cardBlock, /width:\s*446px;/);
  assert.match(cardBlock, /padding:\s*20px;/);
  assert.match(stageBlock, /height:\s*304px;/);
  assert.match(textBlock, /gap:\s*8px;/);
  assert.match(descriptionListBlock, /display:\s*flex;/);
  assert.match(descriptionListBlock, /flex-direction:\s*column;/);
  assert.match(descriptionListBlock, /gap:\s*0;/);
  assert.match(footerActionsBlock, /gap:\s*8px;/);
});
