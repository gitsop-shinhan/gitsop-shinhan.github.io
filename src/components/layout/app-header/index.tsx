'use client';

import { sitePath } from '@/lib/utils/site-path';
import { useCallback, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Dropdown, Flex, theme } from 'antd';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import ShiHeaderDividerVertical from '@/assets/icons/hddn/ShiHeaderDividerVertical.svg';
import { useChangeLocale } from '@/i18n/locale-provider';
import { routing } from '@/i18n/routing';
import { DownOutlined } from '@/components/common/icons';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import { useAuth } from '@/lib/providers/auth-provider';
import {
  getSearchExperimentFlags,
  resolveSearchExperimentMode,
  SEARCH_EXPERIMENT_QUERY_KEY,
  type SearchExperimentMode,
} from '@/lib/utils/search-experiment';
import { resolveAvatarUrlFromProfileValue } from '@/lib/utils/user-profile-avatar';
import type { HeaderQuickLinkItem } from '@/lib/layout/header-quick-links';
import HeaderRepositorySearch from './header-repository-search';
import styles from './index.module.css';
import HeaderQuickLinks from './header-quick-links';
import HeaderProfileMenu from './header-profile-menu';
import SearchExperimentControl from './search-experiment-control';
import type { AppHeaderSearchActions } from './search-actions';
import ProfileAvatar from '@/components/common/profile-avatar';

const HEADER_HEIGHT = 64;
const SIDEBAR_WIDTH = 236;
const HEADER_LOGO_FULL_WIDTH = 136;
const HEADER_LOGO_SYMBOL_WIDTH = 36;
const HEADER_QUICK_LINKS_STORAGE_KEY = 'headerQuickLinksExpanded';

interface AppHeaderProps {
  organizationCode: string;
  collapsed: boolean;
  onLogoutClick: () => void;
  searchActions: AppHeaderSearchActions;
  searchExperimentMode?: SearchExperimentMode | null;
  showSearchExperimentControl?: boolean;
  quickLinks?: HeaderQuickLinkItem[];
  quickLinksError?: boolean;
}

export default function AppHeader({
  organizationCode,
  collapsed,
  onLogoutClick,
  searchActions,
  searchExperimentMode: searchExperimentModeProp,
  showSearchExperimentControl,
  quickLinks = [],
  quickLinksError = false,
}: AppHeaderProps) {
  const t = useTranslations('nav');
  const tDashboard = useTranslations('dashboard');
  const tGroups = useTranslations('groups');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { token: rawToken } = theme.useToken();
  const token = rawToken as typeof rawToken & {
    shiColorNeutral6: string;
  };
  const { user } = useAuth();
  const {
    themeMode,
    setThemeMode,
  } =
    useThemeOverride();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const rawSearchExperiment = searchParams.get(SEARCH_EXPERIMENT_QUERY_KEY);
  const searchExperimentMode =
    searchExperimentModeProp ?? resolveSearchExperimentMode(rawSearchExperiment);
  const { enableLayoutFix } = getSearchExperimentFlags(searchExperimentMode);
  const shouldShowSearchExperimentControl =
    showSearchExperimentControl
    ?? (searchExperimentModeProp !== undefined || rawSearchExperiment !== null);
  const activeSearchExperimentMode = searchExperimentMode ?? 'baseline';

  const handleLocaleChange = useChangeLocale();

  const replaceSearchExperiment = useCallback((nextMode: SearchExperimentMode | null) => {
    const nextSearchParams = new URLSearchParams(searchParams.toString());

    if (nextMode) {
      nextSearchParams.set(SEARCH_EXPERIMENT_QUERY_KEY, nextMode);
    } else {
      nextSearchParams.delete(SEARCH_EXPERIMENT_QUERY_KEY);
    }

    const nextQuery = nextSearchParams.toString();
    const nextHref = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    router.replace(nextHref, { scroll: false });
  }, [pathname, router, searchParams]);

  const localeOptions = routing.locales.map((value) => ({
    value,
    label: value === 'ko' ? t('profileLanguageKorean') : t('profileLanguageEnglish'),
  }));

  return (
    <>
      <div
        className={styles.header}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 'var(--header-height, 64px)',
          background: 'var(--color-bg-header)',
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
          alignItems: 'center',
          zIndex: 101,
        }}
      >
        <Link
          className={styles.brand}
          href={`/og/${organizationCode}/dashboard`}
          style={{
            width: SIDEBAR_WIDTH,
            height: HEADER_HEIGHT,
            display: 'flex',
            alignItems: 'center',
            gap: token.marginXS,
            '--brand-symbol': `url("${sitePath('/assets/images/solgit-logo-symbol.svg')}")`,
            paddingLeft: `var(--toolbar-inset, ${collapsed ? 20 : 24}px)`,
            flexShrink: 0,
            transition: 'padding-left 0.2s ease',
            position: 'relative',
            zIndex: 1,
          } as CSSProperties}
        >
          {collapsed ? (
            <Image
              src={sitePath('/assets/images/solgit-logo-symbol.svg')}
              alt="GitSOP"
              width={HEADER_LOGO_SYMBOL_WIDTH}
              height={32}
              style={{ flexShrink: 0 }}
            />
          ) : (
            <Image
              src={sitePath('/assets/images/solgit-logo-full.svg')}
              alt="GitSOP"
              width={HEADER_LOGO_FULL_WIDTH}
              height={32}
              style={{ flexShrink: 0 }}
            />
          )}
        </Link>

        {enableLayoutFix ? (
          // TODO(debug-search-experiment): remove the non-transform centering after Windows QA ends.
          <div
            className={styles.searchSlot}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 2,
            }}
          >
            <div style={{ pointerEvents: 'auto', maxWidth: '100%' }}>
              <HeaderRepositorySearch
                placeholder={t('searchPlaceholder')}
                labels={{
                  activePlaceholder: t('headerSearchActivePlaceholder'),
                  recentRepositories: t('headerSearchRecentRepositories'),
                  recentProjects: t('headerSearchRecentProjects'),
                  repositories: tGroups('searchRepositories'),
                  projects: t('headerSearchProjects'),
                  repositoryResultsTitle: (query) => tGroups('searchRepositoryResultsTitle', { query }),
                  projectResultsTitle: (query) => t('headerSearchProjectResultsTitle', { query }),
                  noResults: tGroups('noResults'),
                  loading: tCommon('loading'),
                  loadFailed: t('headerSearchLoadFailed'),
                }}
                actions={searchActions}
                searchExperimentMode={searchExperimentMode ?? undefined}
              />
            </div>
          </div>
        ) : (
          <div
            className={styles.searchSlot}
            style={{
              position: 'absolute',
              width: 'min(100%, var(--header-search-width))',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 2,
            }}
          >
            <HeaderRepositorySearch
              placeholder={t('searchPlaceholder')}
              labels={{
                activePlaceholder: t('headerSearchActivePlaceholder'),
                recentRepositories: t('headerSearchRecentRepositories'),
                recentProjects: t('headerSearchRecentProjects'),
                repositories: tGroups('searchRepositories'),
                projects: t('headerSearchProjects'),
                repositoryResultsTitle: (query) => tGroups('searchRepositoryResultsTitle', { query }),
                projectResultsTitle: (query) => t('headerSearchProjectResultsTitle', { query }),
                noResults: tGroups('noResults'),
                loading: tCommon('loading'),
                loadFailed: t('headerSearchLoadFailed'),
              }}
              actions={searchActions}
              searchExperimentMode={searchExperimentMode ?? undefined}
            />
          </div>
        )}

        <Flex
          className={styles.actions}
          align="center"
          gap={12}
          style={{ marginRight: `var(--toolbar-inset, ${token.marginXXL}px)`, position: 'relative', zIndex: 1 }}
        >
          <HeaderQuickLinks
            items={quickLinks}
            showDashboardTip={/\/dashboard\/?$/.test(pathname)}
            ariaLabel={tDashboard('quickAccess')}
            disabled={quickLinksError}
            storageKey={HEADER_QUICK_LINKS_STORAGE_KEY}
            labels={{
              prod: tDashboard('quickAccessProduction'),
              dev: tDashboard('quickAccessDevelopment'),
              openServiceMenu: (serviceName) => tDashboard('quickAccessServiceMenu', { serviceName }),
            }}
          />
          <ShiHeaderDividerVertical
            className={styles.divider}
            aria-hidden
            style={{
              width: 16,
              height: 36,
              flexShrink: 0,
              color: token.shiColorNeutral6,
            }}
          />

          <Flex align="center" gap={8}>
            <Dropdown
              trigger={['click']}
              placement="bottomRight"
              popupRender={() => (
                <HeaderProfileMenu
                  themeMode={themeMode}
                  locale={locale}
                  localeOptions={localeOptions}
                  labels={{
                    themeSectionTitle: t('profileThemeModeTitle'),
                    themeModeAriaLabel: t('themeModeAriaLabel'),
                    themeLightLabel: t('profileThemeLight'),
                    themeDarkLabel: t('profileThemeDark'),
                    themeSystemLabel: t('profileThemeSystem'),
                    languageSectionTitle: t('profileLanguageTitle'),
                    languageSelectAriaLabel: t('profileLanguageSelectAriaLabel'),
                    languageSelectPlaceholder: t('profileLanguageSelectPlaceholder'),
                    logoutLabel: t('profileLogout'),
                  }}
                  onThemeModeChange={setThemeMode}
                  onLocaleChange={handleLocaleChange}
                  onLogoutClick={() => {
                    setProfileDropdownOpen(false);
                    onLogoutClick();
                  }}
                />
              )}
              classNames={{ root: 'solgit-profile-dropdown' }}
              onOpenChange={setProfileDropdownOpen}
            >
              <Flex aria-label={user?.name} align="center" gap={token.marginSM} style={{ cursor: 'pointer' }}>
                <ProfileAvatar
                  name={user?.name}
                  avatarSrc={resolveAvatarUrlFromProfileValue(user?.userProfiles)}
                  size={token.controlHeight}
                />
                <div className={styles.profileDetails}>
                  <span
                    style={{
                      fontFamily: 'var(--font-family)',
                      fontWeight: 600,
                      fontSize: token.fontSize,
                      lineHeight: '1.57em',
                      color: token.colorText,
                      maxWidth: 200,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {user?.name || '-'}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-family)',
                      fontWeight: 400,
                      fontSize: token.fontSizeSM,
                      lineHeight: '1.67em',
                      color: token.colorTextTertiary,
                    }}
                  >
                    {user?.userRoleCodeNm}
                  </span>
                </div>
                <DownOutlined
                  className={styles.profileChevron}
                  aria-hidden
                  style={{
                    flexShrink: 0,
                    fontSize: 20,
                    color: token.colorTextTertiary,
                    transform: profileDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease',
                  }}
                />
              </Flex>
            </Dropdown>
          </Flex>
        </Flex>
      </div>

      {shouldShowSearchExperimentControl ? (
        <SearchExperimentControl
          activeMode={activeSearchExperimentMode}
          onModeChange={(nextMode) => replaceSearchExperiment(nextMode)}
          onClose={() => replaceSearchExperiment(null)}
        />
      ) : null}
    </>
  );
}
