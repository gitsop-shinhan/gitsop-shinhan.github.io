'use client';

import { sitePath } from '@/lib/utils/site-path';
import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { Avatar, Button, theme } from 'antd';
import {
  PlusOutlined,
  RightOutlined,
} from '@/components/common/icons';
import HeaderQuickLinkPowerImage from '@/assets/images/header/quick-links/link-power.png';
import EcamsIcon from '@/assets/icons/hddn/ShiHeaderQuickLinkEcams.svg';
import ShieldIcon from '@/assets/icons/hddn/ShiHeaderQuickLinkShield.svg';
import AiReviewIcon from '@/assets/icons/hddn/ShiHeaderQuickLinkAiReview.svg';
import type { HeaderQuickLinkItem } from '@/lib/layout/header-quick-links';
import { resolveAvatarUrlFromProfileValue } from '@/lib/utils/user-profile-avatar';
import {
  buildHeaderQuickLinkEnvironmentButtons,
  DEFAULT_HEADER_QUICK_LINK_ENVIRONMENT_LABELS,
  getHeaderQuickLinkInitials,
  type HeaderQuickLinkEnvironmentLabels,
} from './header-quick-links.presentation';
import styles from './header-quick-links.module.css';

type HeaderQuickLinksProps = {
  items?: HeaderQuickLinkItem[];
  showDashboardTip?: boolean;
  defaultExpanded?: boolean;
  defaultOpenServiceKey?: string;
  ariaLabel?: string;
  disabled?: boolean;
  storageKey?: string;
  labels?: Partial<HeaderQuickLinkEnvironmentLabels> & {
    openServiceMenu?: (serviceName: string) => string;
  };
};

type HeaderQuickLinksThemeToken = {
  shiColorNeutral0?: string;
  shiColorNeutral4?: string;
  shiColorNeutral5?: string;
  shiColorQuickLinkPowerBg?: string;
};

type LegacyMattermostQuickLinkItem = {
  key: 'mattermost';
  serviceName: 'Mattermost';
  href: string;
  openInNewTab: true;
  imageSrc: StaticImageData;
};

type HeaderQuickLinkDisplayItem =
  | HeaderQuickLinkItem
  | LegacyMattermostQuickLinkItem;

type HeaderQuickLinksStyle = CSSProperties & {
  '--header-quick-link-focus-color'?: string;
  '--header-quick-link-panel-bg'?: string;
  '--header-quick-link-panel-border'?: string;
  '--header-quick-link-panel-shadow'?: string;
  '--header-quick-link-item-border-active'?: string;
  '--header-quick-link-avatar-fallback-bg'?: string;
  '--header-quick-link-avatar-fallback-text'?: string;
};

const getExpandedWidth = (itemCount: number) => 8 + ((itemCount + 1) * 36) + (itemCount * 6);
const getCollapsedWidth = (itemCount: number) => 8 + ((itemCount + 1) * 36) - (itemCount * 14);
const EXPANDED_STEP = 42;
const COLLAPSED_STEP = 22;
const EDGE_PADDING = 4;
const serviceIcons = {
  ecams: <EcamsIcon width={28} height={6} aria-hidden />,
  shield: <ShieldIcon width={22} height={25} aria-hidden />,
  aiReview: <AiReviewIcon width={28} height={28} aria-hidden />,
};

const LEGACY_MATTERMOST_QUICK_LINK: LegacyMattermostQuickLinkItem = {
  key: 'mattermost',
  serviceName: 'Mattermost',
  href: '/mattermost',
  openInNewTab: true,
  imageSrc: HeaderQuickLinkPowerImage,
};

const getAbsoluteMattermostHref = () => {
  if (typeof window === 'undefined') {
    return LEGACY_MATTERMOST_QUICK_LINK.href;
  }

  const { protocol, host } = window.location;
  return `${protocol}//${host}/mattermost`;
};

const readStoredExpanded = (storageKey: string | undefined, defaultExpanded: boolean) => {
  if (!storageKey || typeof window === 'undefined') {
    return defaultExpanded;
  }

  const storedValue = window.localStorage.getItem(storageKey);
  if (storedValue === 'true') {
    return true;
  }
  if (storedValue === 'false') {
    return false;
  }

  return defaultExpanded;
};

export default function HeaderQuickLinks({
  items = [],
  showDashboardTip = false,
  defaultExpanded = true,
  defaultOpenServiceKey,
  ariaLabel = 'Quick access',
  disabled = false,
  storageKey,
  labels,
}: HeaderQuickLinksProps) {
  const { token } = theme.useToken();
  const {
    shiColorNeutral0,
    shiColorNeutral4,
    shiColorNeutral5,
    shiColorQuickLinkPowerBg,
  } = token as typeof token & HeaderQuickLinksThemeToken;
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [openServiceKey, setOpenServiceKey] = useState<string | null>(
    defaultOpenServiceKey ?? null,
  );
  const [legacyMattermostHref, setLegacyMattermostHref] = useState(LEGACY_MATTERMOST_QUICK_LINK.href);
  const [imageLoadFailures, setImageLoadFailures] = useState<Record<string, boolean>>({});
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mergedLabels = {
    ...DEFAULT_HEADER_QUICK_LINK_ENVIRONMENT_LABELS,
    ...labels,
    openServiceMenu: labels?.openServiceMenu ?? ((serviceName: string) => `${serviceName} ${ariaLabel}`),
  };
  const displayItems: HeaderQuickLinkDisplayItem[] = [
    ...items,
    {
      ...LEGACY_MATTERMOST_QUICK_LINK,
      href: legacyMattermostHref,
    },
  ];

  useEffect(() => {
    setExpanded(readStoredExpanded(storageKey, defaultExpanded));
  }, [defaultExpanded, storageKey]);

  useEffect(() => {
    setLegacyMattermostHref(getAbsoluteMattermostHref());
  }, []);

  useEffect(() => {
    setOpenServiceKey((currentOpenKey) => {
      if (currentOpenKey && items.some((item) => item.key === currentOpenKey)) {
        return currentOpenKey;
      }

      if (defaultOpenServiceKey && items.some((item) => item.key === defaultOpenServiceKey)) {
        return defaultOpenServiceKey;
      }

      return null;
    });
  }, [defaultOpenServiceKey, items]);

  useEffect(() => {
    if (!openServiceKey) {
      return undefined;
    }

    const handleDocumentMouseDown = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (!rootRef.current?.contains(target)) {
        setOpenServiceKey(null);
      }
    };

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenServiceKey(null);
      }
    };

    document.addEventListener('mousedown', handleDocumentMouseDown);
    document.addEventListener('keydown', handleDocumentKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleDocumentMouseDown);
      document.removeEventListener('keydown', handleDocumentKeyDown);
    };
  }, [openServiceKey]);

  const width = expanded
    ? getExpandedWidth(displayItems.length)
    : getCollapsedWidth(displayItems.length);
  const itemStep = expanded ? EXPANDED_STEP : COLLAPSED_STEP;
  const quickLinksBackground = shiColorNeutral4 ?? token.colorFillTertiary;
  const neutralItemBackground = shiColorNeutral0 ?? token.colorBgContainer;
  const neutralItemBorder = shiColorNeutral4 ?? token.colorBorderSecondary;
  const ToggleIcon = expanded ? RightOutlined : PlusOutlined;
  const rootStyle: HeaderQuickLinksStyle = {
    width,
    background: quickLinksBackground,
    color: token.colorText,
    '--header-quick-link-focus-color': token.colorPrimary,
    '--header-quick-link-panel-bg': token.colorBgElevated ?? token.colorBgContainer,
    '--header-quick-link-panel-border': token.colorBorderSecondary,
    '--header-quick-link-panel-shadow': token.boxShadowSecondary,
    '--header-quick-link-item-border-active': token.colorPrimaryBorder,
    '--header-quick-link-avatar-fallback-bg': token.colorFillTertiary,
    '--header-quick-link-avatar-fallback-text': token.colorTextSecondary,
  };

  return (
    <div
      ref={rootRef}
      data-cursor-tip={showDashboardTip && !openServiceKey ? 'quickLinks' : undefined}
      className={styles.root}
      style={rootStyle}
    >
      <div className={styles.group}>
        {displayItems.map((item, index) => {
          const isOpen = item.key === openServiceKey;
          const itemRight = EDGE_PADDING + ((displayItems.length - index) * itemStep);
          const slotStyle = {
            right: itemRight,
            zIndex: isOpen ? displayItems.length + 3 : (expanded ? 1 : index + 1),
          } as const;

          if ('href' in item) {
            return (
              <div
                key={item.key}
                className={styles.itemSlot}
                style={slotStyle}
              >
                <a
                  href={sitePath(item.href)}
                  className={styles.itemButton}
                  style={{
                    background: shiColorQuickLinkPowerBg ?? neutralItemBackground,
                    border: `1px solid ${shiColorNeutral5 ?? neutralItemBorder}`,
                  }}
                  aria-label={item.serviceName}
                  target={item.openInNewTab ? '_blank' : undefined}
                  rel={item.openInNewTab ? 'noreferrer noopener' : undefined}
                  title={showDashboardTip ? undefined : item.serviceName}
                  onClick={() => {
                    setOpenServiceKey(null);
                  }}
                >
                  <Image
                    src={item.imageSrc}
                    alt={item.serviceName}
                    width={27}
                    height={27}
                  />
                </a>
              </div>
            );
          }

          const imageUrl = imageLoadFailures[item.key]
            ? undefined
            : resolveAvatarUrlFromProfileValue(item.profileValue);
          const environmentButtons = buildHeaderQuickLinkEnvironmentButtons(
            item,
            {
              prod: mergedLabels.prod,
              dev: mergedLabels.dev,
            },
            disabled,
          );

          return (
            <div
              key={item.key}
              className={styles.itemSlot}
              style={slotStyle}
            >
              <button
                type="button"
                className={`${styles.itemButton}${isOpen ? ` ${styles.itemButtonOpen}` : ''}`}
                style={{
                  background: neutralItemBackground,
                  border: `1px solid ${isOpen ? token.colorPrimaryBorder : neutralItemBorder}`,
                }}
                aria-label={mergedLabels.openServiceMenu(item.serviceName)}
                aria-expanded={isOpen}
                onClick={() => {
                  setOpenServiceKey((currentOpenKey) => (
                    currentOpenKey === item.key ? null : item.key
                  ));
                }}
                title={showDashboardTip ? undefined : item.serviceName}
              >
                {item.icon ? serviceIcons[item.icon] : imageUrl
                  ? (
                    <Avatar
                      size={36}
                      src={imageUrl}
                      className={styles.avatarFrame}
                      style={{ backgroundColor: token.colorFillTertiary }}
                      onError={() => {
                        setImageLoadFailures((currentState) => (
                          currentState[item.key]
                            ? currentState
                            : { ...currentState, [item.key]: true }
                        ));
                        return false;
                      }}
                    />
                  )
                  : (
                    <span className={styles.initialsBadge}>
                      {getHeaderQuickLinkInitials(item.serviceName)}
                    </span>
                  )}
              </button>

              {isOpen ? (
                <div className={styles.panel} role="dialog" aria-label={item.serviceName}>
                  <div className={styles.panelButtons}>
                    {environmentButtons.map((button) => (
                      <Button
                        key={button.key}
                        size="small"
                        className={styles.envButton}
                        disabled={button.disabled}
                        href={button.url && sitePath(button.url)}
                        target={button.url ? '_blank' : undefined}
                        rel={button.url ? 'noopener noreferrer' : undefined}
                        onClick={() => {
                          if (!button.url) {
                            return;
                          }

                          setOpenServiceKey(null);
                        }}
                      >
                        {button.label}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
        <button
          type="button"
          className={styles.toggleButton}
          style={{
            right: EDGE_PADDING,
            zIndex: displayItems.length + 2,
            background: neutralItemBackground,
            border: `1px solid ${shiColorNeutral5 ?? neutralItemBorder}`,
          }}
          onClick={() => {
            setExpanded((previous) => {
              const nextExpanded = !previous;

              if (!nextExpanded) {
                setOpenServiceKey(null);
              }

              if (storageKey && typeof window !== 'undefined') {
                window.localStorage.setItem(storageKey, String(nextExpanded));
              }

              return nextExpanded;
            });
          }}
          aria-label={ariaLabel}
          aria-expanded={expanded}
        >
          <ToggleIcon
            aria-hidden
            style={{
              fontSize: 18,
              color: token.colorText,
            }}
          />
        </button>
      </div>
    </div>
  );
}
