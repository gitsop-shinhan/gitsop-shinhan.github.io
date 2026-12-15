'use client';

import type { KeyboardEvent, MouseEvent } from 'react';
import { Button, Flex, Typography, theme } from 'antd';
import {
  PlusOutlined,
  ShiIconGitArchive,
  ShiIconGitRepository,
} from '@/components/common/icons';
import ShiListElementStar from '@/components/common/shi-list-element-star';
import { resolveGitIconVariantStyle, type GitIconVariant } from '@/components/common/shi-icon/git/variants';

const { Text } = Typography;

export type ShiCardGitVariant = 'root' | 'sub' | 'repository' | 'add';
export type ShiCardGitSize = 'default' | 'dashboard';

const FAVORITE_CARD_HEIGHT = 67;
const ADD_CARD_HEIGHT = 67;
const ICON_WRAPPER_SIZE = 35;
const FAVORITE_CARD_BACKGROUND = 'var(--ant-shi-color-neutral-2)';
const ADD_CARD_BACKGROUND = 'transparent';
const FAVORITE_CARD_TEXT_COLOR = 'var(--ant-color-text)';

interface ShiCardGitBaseProps {
  className?: string;
  onClick?: () => void;
  size?: ShiCardGitSize;
  iconSize?: number;
}

export interface ShiCardGitFavoriteProps extends ShiCardGitBaseProps {
  variant: Exclude<ShiCardGitVariant, 'add'>;
  title: string;
  isFavorited?: boolean;
  favoriteAriaLabel: string;
  onFavoriteClick?: (event: MouseEvent<HTMLElement>) => void;
}

export interface ShiCardGitAddProps extends ShiCardGitBaseProps {
  variant: 'add';
  addLabel: string;
}

export type ShiCardGitProps = ShiCardGitFavoriteProps | ShiCardGitAddProps;

const triggerCardClick = (event: KeyboardEvent<HTMLDivElement>, onClick?: () => void) => {
  if (event.target !== event.currentTarget || !onClick || (event.key !== 'Enter' && event.key !== ' ')) {
    return;
  }

  event.preventDefault();
  onClick();
};

const applyFocusRing = (element: HTMLElement, focused: boolean, focusColor: string) => {
  element.style.boxShadow = focused ? `0 0 0 2px ${focusColor}` : 'none';
};

function GitCircleIcon({
  bgColor,
  iconColor,
  iconSize,
  Icon,
  titleLineHeight,
}: {
  bgColor: string;
  iconColor: string;
  iconSize: number;
  Icon: typeof ShiIconGitArchive | typeof ShiIconGitRepository;
  titleLineHeight: number;
}) {
  return (
    <span
      aria-hidden
      style={{
        width: ICON_WRAPPER_SIZE,
        height: ICON_WRAPPER_SIZE,
        borderRadius: '50%',
        background: bgColor,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon style={{ fontSize: iconSize, color: iconColor, lineHeight: `${titleLineHeight}px` }} />
    </span>
  );
}

export default function ShiCard_Git(props: ShiCardGitProps) {
  const { token } = theme.useToken();
  const extendedToken = token as typeof token & {
    borderRadiusXXLG?: number;
  };
  const size = props.size ?? 'default';
  const titleLineHeight = token.fontSizeLG * token.lineHeightLG;
  const addLineHeight = token.fontSize * token.lineHeight;
  const cardRadius = size === 'dashboard'
    ? `${extendedToken.borderRadiusXXLG ?? 24}px`
    : 'var(--ant-border-radius-xxlg, 24px)';
  const primaryColor = token.colorPrimary;
  const focusColor = token.colorPrimaryBorderHover;
  const favoriteCardBackground = size === 'dashboard'
    ? token.colorFillTertiary
    : FAVORITE_CARD_BACKGROUND;
  const favoriteCardTextColor = size === 'dashboard'
    ? token.colorTextHeading
    : FAVORITE_CARD_TEXT_COLOR;
  const addCardBackground = ADD_CARD_BACKGROUND;
  const addCardBorder = size === 'dashboard'
    ? token.colorPrimaryBorder
    : token.colorPrimaryBorderHover;

  if (props.variant === 'add') {
    return (
      <Button
        type="text"
        className={props.className}
        style={{
          width: '100%',
          minWidth: 0,
          height: ADD_CARD_HEIGHT,
          boxSizing: 'border-box',
          justifyContent: 'center',
          padding: 16,
          border: `1px dashed ${addCardBorder}`,
          borderRadius: cardRadius,
          background: addCardBackground,
          boxShadow: 'none',
          cursor: props.onClick ? 'pointer' : 'default',
        }}
        onClick={props.onClick}
        onFocus={(event) => applyFocusRing(event.currentTarget, true, focusColor)}
        onBlur={(event) => applyFocusRing(event.currentTarget, false, focusColor)}
      >
        <Flex
          align="center"
          justify="center"
          gap={6}
          style={{
            minHeight: 36,
            padding: '0 12px',
            borderRadius: token.borderRadiusLG,
            color: primaryColor,
          }}
        >
          <PlusOutlined style={{ fontSize: 16, color: primaryColor }} />
          <Text
            style={{
              color: primaryColor,
              fontSize: token.fontSize,
              fontWeight: 400,
              lineHeight: `${addLineHeight}px`,
            }}
          >
            {props.addLabel}
          </Text>
        </Flex>
      </Button>
    );
  }

  const title = props.title?.trim() || '-';
  const { bgColor, iconColor, iconSize, iconName } = resolveGitIconVariantStyle(
    props.variant as GitIconVariant,
    token,
  );
  const resolvedIconSize = props.iconSize ?? iconSize;
  const Icon = iconName === 'ShiIconGitArchive' ? ShiIconGitArchive : ShiIconGitRepository;

  return (
    <div
      className={props.className}
      style={{
        width: '100%',
        minWidth: 0,
        height: FAVORITE_CARD_HEIGHT,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        padding: 16,
        borderRadius: cardRadius,
        background: favoriteCardBackground,
        cursor: props.onClick ? 'pointer' : 'default',
      }}
      onClick={props.onClick}
      onKeyDown={(event) => triggerCardClick(event, props.onClick)}
      onFocus={(event) => applyFocusRing(event.currentTarget, true, focusColor)}
      onBlur={(event) => applyFocusRing(event.currentTarget, false, focusColor)}
      role={props.onClick ? 'button' : undefined}
      tabIndex={props.onClick ? 0 : undefined}
    >
      <Flex align="center" gap={12} style={{ width: '100%', minWidth: 0 }}>
        <GitCircleIcon
          bgColor={bgColor}
          iconColor={iconColor}
          iconSize={resolvedIconSize}
          Icon={Icon}
          titleLineHeight={titleLineHeight}
        />
        <Text
          ellipsis
          title={title}
          style={{
            flex: 1,
            minWidth: 0,
            color: favoriteCardTextColor,
            fontSize: token.fontSizeLG,
            fontWeight: 600,
            lineHeight: `${titleLineHeight}px`,
          }}
        >
          {title}
        </Text>
        <Button
          type="text"
          aria-label={props.favoriteAriaLabel}
          disabled={!props.onFavoriteClick}
          style={{
            width: 20,
            minWidth: 20,
            height: 20,
            padding: 0,
            border: 0,
            boxShadow: 'none',
            color: primaryColor,
            cursor: props.onFavoriteClick ? 'pointer' : 'default',
          }}
          onClick={(event) => {
            event.stopPropagation();
            props.onFavoriteClick?.(event);
          }}
          onFocus={(event) => applyFocusRing(event.currentTarget, true, focusColor)}
          onBlur={(event) => applyFocusRing(event.currentTarget, false, focusColor)}
        >
          <ShiListElementStar
            active={props.isFavorited !== false}
            size={20}
            inactiveColor={primaryColor}
            activeColor={primaryColor}
          />
        </Button>
      </Flex>
    </div>
  );
}
