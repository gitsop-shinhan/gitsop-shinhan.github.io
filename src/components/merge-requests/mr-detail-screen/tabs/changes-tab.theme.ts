export type ChangesViewType = 'split' | 'unified';

type ChangesThemeTokenLike = {
  colorBgContainer: string;
  colorBgLayout: string;
  colorBgBase?: string;
  colorWhite?: string;
  colorBorder: string;
  colorText: string;
  colorTextSecondary: string;
  colorFillAlter?: string;
  colorFillSecondary?: string;
  colorFillQuaternary?: string;
  colorBorderSecondary?: string;
  colorTextTertiary?: string;
  colorSuccess: string;
  colorSuccessBg?: string;
  colorSuccessBgHover?: string;
  colorError: string;
  colorErrorBg?: string;
  colorErrorBgHover?: string;
  colorPrimaryBg: string;
  colorPrimaryBgHover?: string;
  fontSizeHeading4?: number | string;
  fontSizeLG?: number | string;
  lineHeightHeading4?: number | string;
};

export type ChangesTabStyleVars = Record<
  `--mr-changes-${string}` | `--repo-tree-header-title-${string}`,
  string
>;

export type ChangesDiffTheme = {
  background: string;
  text: string;
  selectionBackground: string;
  selectionText: string;
  gutterInsertBackground: string;
  gutterInsertText: string;
  gutterDeleteBackground: string;
  gutterDeleteText: string;
  gutterSelectedBackground: string;
  gutterSelectedText: string;
  codeInsertBackground: string;
  codeInsertText: string;
  codeDeleteBackground: string;
  codeDeleteText: string;
  codeInsertEditBackground: string;
  codeInsertEditText: string;
  codeDeleteEditBackground: string;
  codeDeleteEditText: string;
  codeSelectedBackground: string;
  codeSelectedText: string;
  omitGutterLine: string;
  fontFamily: string;
  fontSize: string;
  headerBackground: string;
  headerText: string;
  headerSubtleText: string;
  borderColor: string;
};

export const CHANGE_PANEL_WIDTH = 236;

const resolveSurfaceBase = (token: ChangesThemeTokenLike) =>
  token.colorBgBase ?? token.colorWhite ?? token.colorBgContainer;

const toPixelValue = (value: number | string | undefined, fallback: string) => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  return typeof value === 'number' ? `${value}px` : value;
};

const toCssValue = (value: number | string | undefined, fallback: string) => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  return `${value}`;
};

export const createChangesTabStyleVars = (
  token: ChangesThemeTokenLike,
): ChangesTabStyleVars => ({
  '--mr-changes-panel-width': `${CHANGE_PANEL_WIDTH}px`,
  '--mr-changes-surface-bg': resolveSurfaceBase(token),
  '--mr-changes-surface-muted': token.colorFillAlter ?? token.colorBgLayout,
  '--mr-changes-surface-subtle':
    token.colorFillQuaternary ?? token.colorFillAlter ?? token.colorBgLayout,
  '--mr-changes-layout-bg': token.colorBgLayout,
  '--mr-changes-panel-bg': token.colorBgLayout,
  '--mr-changes-panel-section-bg': token.colorFillAlter ?? token.colorBgLayout,
  '--mr-changes-panel-selected-bg':
    token.colorPrimaryBgHover ?? token.colorPrimaryBg,
  '--mr-changes-border': token.colorBorder,
  '--mr-changes-border-secondary':
    token.colorBorderSecondary ?? token.colorBorder,
  '--mr-changes-text': token.colorText,
  '--mr-changes-text-secondary': token.colorTextSecondary,
  '--mr-changes-text-tertiary':
    token.colorTextTertiary ?? token.colorTextSecondary,
  '--mr-changes-success': token.colorSuccess,
  '--mr-changes-error': token.colorError,
  '--mr-changes-primary-bg': token.colorPrimaryBg,
  '--mr-changes-primary-hover-bg':
    token.colorPrimaryBgHover ?? token.colorPrimaryBg,
  '--repo-tree-header-title-color': token.colorText,
  '--repo-tree-header-title-font-size': toPixelValue(
    token.fontSizeHeading4 ?? token.fontSizeLG,
    '20px',
  ),
  '--repo-tree-header-title-line-height': toCssValue(
    token.lineHeightHeading4,
    '1.4',
  ),
});

export const createChangesDiffTheme = (
  token: ChangesThemeTokenLike,
): ChangesDiffTheme => ({
  background: resolveSurfaceBase(token),
  text: token.colorText,
  selectionBackground: token.colorPrimaryBgHover ?? token.colorPrimaryBg,
  selectionText: token.colorText,
  gutterInsertBackground: token.colorSuccessBgHover ?? token.colorSuccessBg ?? token.colorBgLayout,
  gutterInsertText: token.colorTextSecondary,
  gutterDeleteBackground: token.colorErrorBgHover ?? token.colorErrorBg ?? token.colorBgLayout,
  gutterDeleteText: token.colorTextSecondary,
  gutterSelectedBackground: resolveSurfaceBase(token),
  gutterSelectedText: token.colorTextSecondary,
  codeInsertBackground: token.colorSuccessBg ?? token.colorBgLayout,
  codeInsertText: token.colorText,
  codeDeleteBackground: token.colorErrorBg ?? token.colorBgLayout,
  codeDeleteText: token.colorText,
  codeInsertEditBackground:
    token.colorSuccessBgHover ?? token.colorSuccessBg ?? token.colorBgLayout,
  codeInsertEditText: token.colorText,
  codeDeleteEditBackground:
    token.colorErrorBgHover ?? token.colorErrorBg ?? token.colorBgLayout,
  codeDeleteEditText: token.colorText,
  codeSelectedBackground: resolveSurfaceBase(token),
  codeSelectedText: token.colorText,
  omitGutterLine: token.colorTextTertiary ?? token.colorTextSecondary,
  fontFamily: 'var(--font-family-code-stack)',
  fontSize: '12px',
  headerBackground: 'var(--ant-shi-color-neutral-3)',
  headerText: token.colorText,
  headerSubtleText: token.colorTextSecondary,
  borderColor: token.colorBorderSecondary ?? token.colorBorder,
});

export const resolveInitialChangesViewState = (options?: {
  initialSidebarCollapsed?: boolean;
  initialViewType?: ChangesViewType;
}) => ({
  isSidebarCollapsed: options?.initialSidebarCollapsed ?? false,
  viewType: options?.initialViewType ?? 'split',
});
