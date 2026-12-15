'use client';

import { sitePath } from '@/lib/utils/site-path';
import Image from 'next/image';
import { useState, useTransition, type CSSProperties } from 'react';
import { Button, Flex, Spin, theme } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import tutorialStep1ImageUrl from '@/assets/gamification/tutorialImage-1.png';
import tutorialStep2ImageUrl from '@/assets/gamification/tutorialImage-2.png';
import tutorialStep3ImageUrl from '@/assets/gamification/tutorialImage-3.png';
import tutorialStep4ImageUrl from '@/assets/gamification/tutorialImage-4.png';
import tutorialStep5ImageUrl from '@/assets/gamification/tutorialImage-5.png';
import { BellOutlined, CloseOutlined, LeftOutlined, QuestionCircleOutlined, RightOutlined } from '@/components/common/icons';
import dynamic from 'next/dynamic';
import type { GameCanvasActions } from '@/components/gamification/game-canvas/actions';
import type { GameCanvasDailyStat } from '@/components/gamification/game-canvas/types';
import {
  canShiftForestQuarterPeriod,
  createEmptyForestPanelData,
  formatForestQuarterLabel,
  getCurrentForestQuarterPeriod,
  shiftForestQuarterPeriod,
  type ForestQuarterPeriod,
} from '@/lib/dashboard/my-forest';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import { getPaletteTokenValue } from '@/lib/theme/paletteToken';
import { createDashboardPersonalPanelActions } from './actions';
import type { DashboardPersonalPanelProps, DashboardPersonalPanelViewKey } from './types';
import DashboardNoticeBoardModal from './dashboard-notice-board-modal';
import styles from './dashboard-personal-panel.module.css';

const GameCanvas = dynamic(() => import('@/components/gamification/game-canvas'), {
  ssr: false,
  loading: () => <Spin />,
});

const CHARACTER_ASSET_BY_VARIANT = {
  points0To100: sitePath('/assets/images/my-forest/character-0-100.png'),
  points101To250: sitePath('/assets/images/my-forest/character-101-250.png'),
  points251To500: sitePath('/assets/images/my-forest/character-251-500.png'),
  points501To750: sitePath('/assets/images/my-forest/character-501-750.png'),
  points751Plus: sitePath('/assets/images/my-forest/character-751-plus.png'),
} as const;

const MONTH_MARKER_OFFSET_PX = 39;
const FOREST_SWITCH_BUTTON_ICON_SRC = sitePath('/assets/images/my-forest/forest-switch-button-icon.svg');
const GAMIFICATION_POINT_BUTTON_ICON_SRC = sitePath('/assets/images/my-forest/stat-view.svg');

const GAMIFICATION_TUTORIAL_STEPS = [
  { key: 'movement', imageSrc: tutorialStep1ImageUrl },
  { key: 'score', imageSrc: tutorialStep2ImageUrl },
  { key: 'growth', imageSrc: tutorialStep3ImageUrl },
  { key: 'activity', imageSrc: tutorialStep4ImageUrl },
  { key: 'quickLink', imageSrc: tutorialStep5ImageUrl },
] as const;

const DEFAULT_ACTIONS = createDashboardPersonalPanelActions();

const joinClassNames = (...tokens: Array<string | undefined | null | false>) => tokens.filter(Boolean).join(' ');

function DashboardPersonalPanelGamificationViewWithActions({
  actions,
  dailyStats,
  targetQuarter,
  targetYear,
}: {
  actions: GameCanvasActions;
  dailyStats: GameCanvasDailyStat[];
  targetQuarter: ForestQuarterPeriod['quarter'];
  targetYear: number;
}) {
  return (
    <div className={styles.gamificationStage}>
      <GameCanvas actions={actions} dailyStats={dailyStats} targetQuarter={targetQuarter} targetYear={targetYear} />
    </div>
  );
}

function DashboardPersonalPanelGamificationHeader({
  title,
  noticeLabel,
  pointStatusLabel,
  periodLabel,
  targetYear,
  onOpenNotice,
  onOpenTutorial,
  onShiftQuarter,
  onToggleView,
  helpButtonAriaLabel,
  quarterNavAriaLabel,
  previousQuarterAriaLabel,
  nextQuarterAriaLabel,
  isPreviousQuarterDisabled,
}: {
  title: string;
  noticeLabel: string;
  pointStatusLabel: string;
  periodLabel: string;
  targetYear: number;
  onOpenNotice: () => void;
  onOpenTutorial: () => void;
  onShiftQuarter: (delta: number) => void;
  onToggleView?: () => void;
  helpButtonAriaLabel: string;
  quarterNavAriaLabel: string;
  previousQuarterAriaLabel: string;
  nextQuarterAriaLabel: string;
  isPreviousQuarterDisabled: boolean;
}) {
  void targetYear;
  return (
    <div className={joinClassNames(styles.header, styles.gamificationHeader)}>
      <div className={styles.gamificationHeaderMeta}>
        <div className={styles.gamificationHeaderTitleGroup}>
          <p className={styles.title}>{title}</p>
          <button
            type='button'
            className={styles.gamificationHelpButton}
            aria-label={helpButtonAriaLabel}
            onClick={() => {
              onOpenTutorial();
            }}
          >
            <QuestionCircleOutlined />
          </button>
        </div>
        <div className={styles.gamificationQuarterButton} aria-label={quarterNavAriaLabel} role='group'>
          <button
            type='button'
            className={styles.gamificationQuarterIconButton}
            aria-label={previousQuarterAriaLabel}
            disabled={isPreviousQuarterDisabled}
            onClick={() => {
              onShiftQuarter(-1);
            }}
          >
            <LeftOutlined />
          </button>
          <span className={styles.gamificationQuarterButtonLabel}>{periodLabel}</span>
          <button
            type='button'
            className={styles.gamificationQuarterIconButton}
            aria-label={nextQuarterAriaLabel}
            onClick={() => {
              onShiftQuarter(1);
            }}
          >
            <RightOutlined />
          </button>
        </div>
      </div>
      <div className={joinClassNames(styles.headerActions, styles.gamificationHeaderPrimaryActions)}>
        <Button
          shape='round'
          className={styles.headerActionButton}
          icon={<BellOutlined />}
          onClick={onOpenNotice}
        >
          {noticeLabel}
        </Button>
        <Button
          shape='round'
          className={joinClassNames(styles.headerActionButton, styles.gamificationPointButton)}
          onClick={onToggleView}
          icon={(
            <span className={styles.switchButtonIconWrap}>
              <Image
                src={GAMIFICATION_POINT_BUTTON_ICON_SRC}
                alt=''
                fill
                aria-hidden
                className={styles.switchButtonIcon}
              />
            </span>
          )}
        >
          {pointStatusLabel}
        </Button>
      </div>
    </div>
  );
}

function DashboardPersonalPanelGamificationTutorialOverlay({
  onClose,
  onPrevious,
  onNext,
  stepIndex,
  closeButtonAriaLabel,
}: {
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  stepIndex: number;
  closeButtonAriaLabel: string;
}) {
  const t = useTranslations('dashboard.forest.gamification.tutorial');
  const step = GAMIFICATION_TUTORIAL_STEPS[stepIndex] ?? GAMIFICATION_TUTORIAL_STEPS[0];

  return (
    <div className={styles.tutorialOverlay}>
      <div className={styles.tutorialMask} />
      <div className={styles.tutorialCard}>
        <button
          type='button'
          className={styles.tutorialCloseButton}
          aria-label={closeButtonAriaLabel}
          onClick={() => {
            onClose();
          }}
        >
          <CloseOutlined />
        </button>
        <div className={styles.tutorialContent}>
          <div className={styles.tutorialStage}>
            <Image
              src={step.imageSrc}
              alt=''
              fill
              aria-hidden
              className={styles.tutorialStageImage}
            />
          </div>
          <div className={styles.tutorialTextBlock}>
            <p className={styles.tutorialTitle}>
              {t(`${step.key}.prefix`)}
              <span className={styles.tutorialTitleHighlight}>{t(`${step.key}.title`)}</span>
            </p>
            <div className={styles.tutorialDescriptionList}>
              {(['firstLine', 'secondLine'] as const).map((line) => (
                <p key={line} className={styles.tutorialDescription}>
                  {t(`${step.key}.${line}`)}
                </p>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.tutorialFooter}>
          <div className={styles.tutorialIndicatorList}>
            {GAMIFICATION_TUTORIAL_STEPS.map((tutorialStep, index) => (
              <span
                key={tutorialStep.key}
                className={joinClassNames(
                  styles.tutorialIndicator,
                  index === stepIndex && styles.tutorialIndicatorActive,
                )}
              />
            ))}
          </div>
          <div className={styles.tutorialFooterActions}>
            {stepIndex > 0 ? (
              <button type='button' className={styles.tutorialPreviousButton} onClick={onPrevious}>
                {t('previous')}
              </button>
            ) : null}
            <button type='button' className={styles.tutorialNextButton} onClick={onNext}>
              {t(stepIndex === GAMIFICATION_TUTORIAL_STEPS.length - 1 ? 'done' : 'next')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardPersonalPanelForestView({
  activeViewKey = 'forest',
  initialTutorialOpen,
  className,
  userId,
  initialPeriod,
  title,
  switchLabel,
  noticeLabel,
  previousQuarterAriaLabel,
  nextQuarterAriaLabel,
  emptyMessage,
  errorMessage,
  loadingMessage,
  noticeModalLabels,
  data,
  actions,
  onToggleView,
}: DashboardPersonalPanelProps) {
  const tDashboard = useTranslations('dashboard');
  const { token } = theme.useToken();
  const { resolvedThemeMode } = useThemeOverride();
  const extendedToken = token as typeof token & {
    borderRadiusXXLG?: number;
    boxShadowTertiary?: string;
    shiColorNeutral0?: string;
  };
  const isDarkTheme = resolvedThemeMode === 'dark';
  const [period, setPeriod] = useState<ForestQuarterPeriod>(
    initialPeriod ?? data?.period ?? getCurrentForestQuarterPeriod(),
  );
  const [isPending, startTransition] = useTransition();
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(initialTutorialOpen ?? false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const resolvedActions = actions ?? DEFAULT_ACTIONS;
  const resolvedTitle = title ?? tDashboard('forest.title');
  const resolvedSwitchLabel = switchLabel ?? tDashboard('forest.switch');
  const resolvedNoticeLabel = noticeLabel ?? tDashboard('forest.notice');
  const resolvedPreviousQuarterAriaLabel = previousQuarterAriaLabel ?? tDashboard('forest.previousQuarterAriaLabel');
  const resolvedNextQuarterAriaLabel = nextQuarterAriaLabel ?? tDashboard('forest.nextQuarterAriaLabel');
  const resolvedEmptyMessage = emptyMessage ?? tDashboard('forest.emptyMessage');
  const resolvedErrorMessageFallback = errorMessage ?? tDashboard('forest.errorMessage');
  const resolvedLoadingMessage = loadingMessage ?? tDashboard('forest.loadingMessage');
  const resolvedGamificationPointStatusLabel = tDashboard('forest.gamification.pointStatusLabel');
  const resolvedGamificationHelpAriaLabel = tDashboard('forest.gamification.helpAriaLabel');
  const resolvedGamificationQuarterNavAriaLabel = tDashboard('forest.gamification.quarterNavAriaLabel');
  const resolvedGamificationTutorialCloseAriaLabel = tDashboard('forest.gamification.tutorial.closeAriaLabel');
  const resolvedCharacterAlt = tDashboard('forest.characterAlt');
  const attendanceLabel = tDashboard('forest.stats.attendance');
  const commitPointsLabel = tDashboard('forest.stats.commitPoints');
  const mrPointsLabel = tDashboard('forest.stats.mrPoints');
  const commentsLabel = tDashboard('forest.stats.comments');
  const gameCanvasActions: GameCanvasActions = {
    onSelectNotice: () => {
      setNoticeModalOpen(true);
    },
    onSelectMergeRequest: () => {
      resolvedActions.goToMergeRequests?.();
    },
    onSelectGit: () => {
      resolvedActions.goToRepositories?.();
    },
  };
  const query = useQuery({
    queryKey: ['dashboardPersonalPanel', 'forest', userId ?? '', period.year, period.quarter],
    queryFn: async () => {
      if (!userId || !resolvedActions.loadForestData) {
        return createEmptyForestPanelData(period, new Date());
      }

      return resolvedActions.loadForestData({
        period,
        userId,
        today: new Date(),
      });
    },
    enabled: !data && Boolean(userId),
    retry: 1,
    staleTime: 0,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });
  const gamificationQuery = useQuery({
    queryKey: ['dashboardPersonalPanel', 'gamification', userId ?? '', period.year],
    queryFn: async () => {
      if (!userId || !resolvedActions.loadGamificationDailyStats) {
        return [];
      }

      return resolvedActions.loadGamificationDailyStats({
        targetYear: period.year,
        userId,
      });
    },
    enabled: activeViewKey === 'gamification' && Boolean(userId),
    retry: 1,
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });

  const rootStyle: CSSProperties & Record<string, string> = {
    ['--forest-shell-bg' as string]: 'var(--color-bg-container)',
    ['--forest-shell-border' as string]: 'var(--color-border-strong)',
    ['--forest-header-bg' as string]: 'var(--color-bg-container)',
    ['--forest-header-border' as string]: 'var(--color-border-strong)',
    ['--forest-header-radius' as string]: `${extendedToken.borderRadiusXXLG ?? 24}px`,
    ['--forest-panel-bg' as string]: 'var(--color-bg-container)',
    ['--forest-panel-border' as string]: 'var(--color-border-strong)',
    ['--forest-title-color' as string]: token.colorTextHeading,
    ['--forest-title-font-size' as string]: `${token.fontSizeXL}px`,
    ['--forest-title-font-weight' as string]: `${token.fontWeightStrong}`,
    ['--forest-title-line-height' as string]: `${Math.round(token.fontSizeXL * token.lineHeightLG)}px`,
    ['--forest-body-font-size' as string]: `${token.fontSize}px`,
    ['--forest-body-line-height' as string]: `${Math.round(token.fontSize * token.lineHeight)}px`,
    ['--forest-button-bg' as string]: 'var(--color-bg-container)',
    ['--forest-button-border' as string]: 'var(--color-border-strong)',
    ['--forest-button-border-hover' as string]: token.colorPrimaryBorderHover,
    ['--forest-button-color' as string]: token.colorText,
    ['--forest-switch-button-bg' as string]: getPaletteTokenValue('blue.2', isDarkTheme),
    ['--forest-switch-button-border' as string]: getPaletteTokenValue('blue.5', isDarkTheme),
    ['--forest-message-color' as string]: token.colorTextSecondary,
    ['--forest-stat-bg' as string]: extendedToken.shiColorNeutral0 ?? token.colorBgContainer,
    ['--forest-stat-shadow' as string]: extendedToken.boxShadowTertiary ?? 'none',
    ['--forest-stat-label-color' as string]: token.colorTextSecondary,
    ['--forest-stat-label-weight' as string]: `${token.fontWeightStrong}`,
    ['--forest-accent-color' as string]: token.colorPrimary,
    ['--forest-month-color' as string]: token.colorTextQuaternary,
    ['--forest-month-font-size' as string]: `${token.fontSizeSM}px`,
    ['--forest-month-line-height' as string]: `${Math.round(token.fontSizeSM * token.lineHeightSM)}px`,
    ['--forest-month-font-weight' as string]: `${token.fontWeightStrong}`,
    ['--forest-heatmap-level-0' as string]: getPaletteTokenValue('colorJandi', isDarkTheme),
    ['--forest-heatmap-level-1' as string]: getPaletteTokenValue('blue.3', isDarkTheme),
    ['--forest-heatmap-level-2' as string]: getPaletteTokenValue('blue.4', isDarkTheme),
    ['--forest-heatmap-level-3' as string]: getPaletteTokenValue('blue.5', isDarkTheme),
    ['--forest-heatmap-level-4' as string]: getPaletteTokenValue('blue.6', isDarkTheme),
    ['--forest-heatmap-level-5' as string]: getPaletteTokenValue('blue.7', isDarkTheme),
  };

  const currentQuarterPeriod = getCurrentForestQuarterPeriod();

  const handleChangeQuarter = (delta: number) => {
    if (delta < 0 && !canShiftForestQuarterPeriod(period, delta, currentQuarterPeriod)) {
      return;
    }

    startTransition(() => {
      setPeriod((previous) => shiftForestQuarterPeriod(previous, delta));
    });
  };

  const activeData = data ?? query.data ?? createEmptyForestPanelData(period, new Date());
  const isQuarterLoading = isPending || query.isFetching;
  const isPreviousQuarterDisabled = isQuarterLoading || !canShiftForestQuarterPeriod(period, -1, currentQuarterPeriod);
  const resolvedErrorMessage = query.error instanceof Error && query.error.message
    ? query.error.message
    : resolvedErrorMessageFallback;
  const panelStatus = !userId
    ? 'empty'
    : query.isError
      ? 'error'
      : !data && query.isPending && !query.data
        ? 'loading'
        : 'ready';
  const characterSrc = CHARACTER_ASSET_BY_VARIANT[activeData.characterVariant];
  const isGamificationView = activeViewKey === 'gamification';
  const formattedPeriodLabel = formatForestQuarterLabel(period);
  const handleOpenNotice = () => {
    setNoticeModalOpen(true);
  };

  return (
    <div className={joinClassNames(styles.root, className)} style={rootStyle}>
      {isGamificationView ? (
        <DashboardPersonalPanelGamificationHeader
          title={resolvedTitle}
          noticeLabel={resolvedNoticeLabel}
          pointStatusLabel={resolvedGamificationPointStatusLabel}
          periodLabel={formattedPeriodLabel}
          targetYear={period.year}
          onOpenNotice={handleOpenNotice}
          onOpenTutorial={() => {
            setTutorialStep(0);
            setTutorialOpen(true);
          }}
          onShiftQuarter={(delta) => {
            handleChangeQuarter(delta);
          }}
          onToggleView={onToggleView}
          helpButtonAriaLabel={resolvedGamificationHelpAriaLabel}
          quarterNavAriaLabel={resolvedGamificationQuarterNavAriaLabel}
          previousQuarterAriaLabel={resolvedPreviousQuarterAriaLabel}
          nextQuarterAriaLabel={resolvedNextQuarterAriaLabel}
          isPreviousQuarterDisabled={isPreviousQuarterDisabled}
        />
      ) : (
        <div className={styles.header}>
          <p className={styles.title}>{resolvedTitle}</p>
          <div className={styles.headerActions}>
            <Button
              shape="round"
              className={styles.headerActionButton}
              icon={<BellOutlined />}
              onClick={handleOpenNotice}
            >
              {resolvedNoticeLabel}
            </Button>
            <Button
              shape="round"
              icon={(
                <span className={styles.switchButtonIconWrap}>
                  <Image
                    src={FOREST_SWITCH_BUTTON_ICON_SRC}
                    alt=""
                    fill
                    aria-hidden
                    className={styles.switchButtonIcon}
                  />
                </span>
              )}
              className={joinClassNames(styles.headerActionButton, styles.headerSwitchButton)}
              onClick={onToggleView}
            >
              {resolvedSwitchLabel}
            </Button>
          </div>
        </div>
      )}
      <div className={joinClassNames(styles.panel, isGamificationView && styles.panelGamification)}>
        {isGamificationView ? (
          <>
            <DashboardPersonalPanelGamificationViewWithActions
              actions={gameCanvasActions}
              dailyStats={gamificationQuery.data ?? []}
              targetQuarter={period.quarter}
              targetYear={period.year}
            />
            {tutorialOpen && (
              <DashboardPersonalPanelGamificationTutorialOverlay
                onClose={() => {
                  setTutorialOpen(false);
                  setTutorialStep(0);
                }}
                onPrevious={() => {
                  setTutorialStep((currentStep) => Math.max(currentStep - 1, 0));
                }}
                onNext={() => {
                  setTutorialStep((currentStep) => {
                    const nextStep = currentStep + 1;
                    if (nextStep >= GAMIFICATION_TUTORIAL_STEPS.length) {
                      setTutorialOpen(false);
                      return 0;
                    }
                    return nextStep;
                  });
                }}
                stepIndex={tutorialStep}
                closeButtonAriaLabel={resolvedGamificationTutorialCloseAriaLabel}
              />
            )}
          </>
        ) : panelStatus === 'loading' ? (
          <div className={styles.statusWrap}>
            <Flex vertical align='center' gap={12}>
              <Spin />
              <p className={styles.messageText}>{resolvedLoadingMessage}</p>
            </Flex>
          </div>
        ) : panelStatus === 'empty' ? (
          <div className={styles.statusWrap}>
            <p className={styles.messageText}>{resolvedEmptyMessage}</p>
          </div>
        ) : panelStatus === 'error' ? (
          <div className={styles.statusWrap}>
            <p className={styles.messageText}>{resolvedErrorMessage}</p>
          </div>
        ) : !data && !resolvedActions.loadForestData ? (
          <div className={styles.statusWrap}>
            <p className={styles.messageText}>{resolvedEmptyMessage}</p>
          </div>
        ) : (
          <>
            <div className={styles.periodNav}>
              <Button
                type="default"
                size="small"
                shape="round"
                icon={<LeftOutlined />}
                aria-label={resolvedPreviousQuarterAriaLabel}
                className={styles.quarterNavButton}
                disabled={isPreviousQuarterDisabled}
                onClick={() => {
                  handleChangeQuarter(-1);
                }}
              />
              <p className={styles.periodLabel}>{formattedPeriodLabel}</p>
              <Button
                type="default"
                size="small"
                shape="round"
                icon={<RightOutlined />}
                aria-label={resolvedNextQuarterAriaLabel}
                className={styles.quarterNavButton}
                disabled={isQuarterLoading}
                onClick={() => {
                  handleChangeQuarter(1);
                }}
              />
            </div>
            <div className={styles.contentRow}>
              <div className={styles.statsColumn}>
                <div className={styles.statCard}>
                  <p className={styles.statLabel}>{attendanceLabel}</p>
                  <p className={styles.statValue}>{activeData.attendance}</p>
                </div>
                <div className={styles.statCard}>
                  <p className={styles.statLabel}>{commitPointsLabel}</p>
                  <p className={styles.statValue}>{activeData.commitPoints}</p>
                </div>
              </div>

              <div className={styles.centerStage}>
                <Image
                  src={characterSrc}
                  alt={resolvedCharacterAlt}
                  width={214}
                  height={221}
                  className={styles.characterImage}
                  priority
                />
              </div>

              <div className={styles.statsColumn}>
                <div className={styles.statCard}>
                  <p className={styles.statLabel}>{mrPointsLabel}</p>
                  <p className={styles.statValue}>{activeData.mrPoints}</p>
                </div>
                <div className={styles.statCard}>
                  <p className={styles.statLabel}>{commentsLabel}</p>
                  <p className={styles.statValue}>{activeData.commentCount}</p>
                </div>
              </div>
            </div>

            <div className={styles.heatmapSection}>
              {activeData.monthMarkers.map((marker) => (
                <p
                  key={`${marker.label}-${marker.column}`}
                  className={styles.monthMarker}
                  style={{ left: `${marker.column * MONTH_MARKER_OFFSET_PX}px` }}
                >
                  {marker.label}
                </p>
              ))}
              <div className={styles.heatmapGrid}>
                {Array.from({ length: 14 }, (_, column) => {
                  const weekCells = activeData.cells.filter((cell) => cell.column === column);

                  return (
                    <div key={`week-${column}`} className={styles.heatmapWeek}>
                      {weekCells.map((cell) => (
                        <div
                          key={cell.key}
                          className={joinClassNames(
                            styles.heatmapCell,
                            styles[`heatmapCellLevel${cell.level}` as keyof typeof styles],
                            !cell.isInQuarter && styles.heatmapCellOutside,
                            cell.isFuture && styles.heatmapCellFuture,
                          )}
                          aria-hidden
                          title={cell.dateIso ?? ''}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
      <DashboardNoticeBoardModal
        open={noticeModalOpen}
        labels={noticeModalLabels}
        actions={resolvedActions}
        onClose={() => {
          setNoticeModalOpen(false);
        }}
      />
    </div>
  );
}

export default function DashboardPersonalPanel(props: DashboardPersonalPanelProps) {
  const [activeViewKey, setActiveViewKey] = useState<DashboardPersonalPanelViewKey>(props.initialViewKey ?? 'forest');

  return (
    <DashboardPersonalPanelForestView
      {...props}
      activeViewKey={activeViewKey}
      onToggleView={() => {
        setActiveViewKey((previous) => (previous === 'forest' ? 'gamification' : 'forest'));
      }}
    />
  );
}

export type {
  DashboardPersonalPanelActions,
} from './actions';
export {
  createDashboardPersonalPanelActions,
} from './actions';
export type {
  DashboardPersonalPanelProps,
  DashboardPersonalPanelNoticeModalLabels,
  DashboardPersonalPanelStatus,
  DashboardPersonalPanelViewKey,
} from './types';
