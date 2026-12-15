'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { Decoration, Diff, Hunk, getCollapsedLinesCountBetween, useSourceExpansion } from 'react-diff-view';
import type {
  EventMap,
  RenderToken,
  RenderGutter,
  ViewType,
} from 'react-diff-view';
import 'react-diff-view/style/index.css';
import { Button, Empty, Flex, Typography, theme as antdTheme } from 'antd';
import {
  DownOutlined,
  RightOutlined,
  VerticalAlignBottomOutlined,
  VerticalAlignOutOutlined,
  VerticalAlignTopOutlined,
} from '@/components/common/icons';
import { Prism, normalizeTokens, themes } from 'prism-react-renderer';
import type { PrismTheme } from 'prism-react-renderer';
import type { Token as PrismToken } from 'prismjs';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import { buildDiffData } from './diffUtils';
import styles from './code-diff-viewer.module.css';

// Keep syntax legible on both the green and red diff backgrounds.
const darkDiffTheme: PrismTheme = {
  ...themes.oneDark,
  styles: [
    ...themes.oneDark.styles,
    { types: ['keyword', 'tag'], style: { color: darkFigmaTokens.token['blue.9'] } },
    { types: ['property', 'symbol', 'deleted'], style: { color: darkFigmaTokens.token['red.9'] } },
    { types: ['comment', 'prolog', 'cdata'], style: { color: darkFigmaTokens.token.colorTextSecondary } },
  ],
};

const prismLanguageLoaders: Record<string, () => Promise<void>> = {
  bash: () => import('prismjs/components/prism-bash').then(() => undefined),
  csharp: () => import('prismjs/components/prism-csharp').then(() => undefined),
  diff: () => import('prismjs/components/prism-diff').then(() => undefined),
  docker: () => import('prismjs/components/prism-docker').then(() => undefined),
  java: () => import('prismjs/components/prism-java').then(() => undefined),
  php: async () => {
    await import('prismjs/components/prism-markup-templating');
    await import('prismjs/components/prism-php');
  },
  ruby: () => import('prismjs/components/prism-ruby').then(() => undefined),
  scss: () => import('prismjs/components/prism-scss').then(() => undefined),
};

const prismLanguagePromises = new Map<string, Promise<void>>();

const loadPrismLanguage = (language: string) => {
  if (Prism.languages[language]) {
    return Promise.resolve();
  }
  const loader = prismLanguageLoaders[language];
  if (!loader) {
    return Promise.resolve();
  }
  const existing = prismLanguagePromises.get(language);
  if (existing) {
    return existing;
  }
  const promise = (async () => {
    (globalThis as { Prism?: typeof Prism }).Prism = Prism;
    await loader();
  })().catch(() => {
    // Ignore if the grammar cannot be loaded.
  });
  prismLanguagePromises.set(language, promise);
  return promise;
};

type PrismTokenNode = {
  type: 'prism';
  value: string;
  prismTypes: string[];
};

export interface CodeDiffTheme {
  background?: string;
  text?: string;
  selectionBackground?: string;
  selectionText?: string;
  gutterInsertBackground?: string;
  gutterInsertText?: string;
  gutterDeleteBackground?: string;
  gutterDeleteText?: string;
  gutterSelectedBackground?: string;
  gutterSelectedText?: string;
  codeInsertBackground?: string;
  codeInsertText?: string;
  codeDeleteBackground?: string;
  codeDeleteText?: string;
  codeInsertEditBackground?: string;
  codeInsertEditText?: string;
  codeDeleteEditBackground?: string;
  codeDeleteEditText?: string;
  codeSelectedBackground?: string;
  codeSelectedText?: string;
  omitGutterLine?: string;
  fontFamily?: string;
  fontSize?: string;
  headerBackground?: string;
  headerText?: string;
  headerSubtleText?: string;
  borderColor?: string;
}

export interface CodeDiffViewerProps {
  codeA: string;
  codeB: string;
  filename: string;
  showHeader?: boolean;
  showLineNumbers?: boolean;
  viewType?: ViewType;
  theme?: CodeDiffTheme;
  titleMeta?: ReactNode;
  headerMeta?: ReactNode;
  showLanguage?: boolean;
  widgets?: Record<string, ReactNode>;
  renderGutter?: RenderGutter;
  gutterEvents?: EventMap;
  codeEvents?: EventMap;
  lineClassName?: string;
  fileIcon?: ReactNode;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  frameRadius?: number;
}

const normalizeLanguageName = (filename: string) => {
  const extensionMatch = filename.trim().toLowerCase().match(/\.([a-z0-9]+)$/);
  const extension = extensionMatch?.[1] ?? '';
  if (!extension) {
    const base = filename.trim().toLowerCase();
    if (base === 'dockerfile') {
      return 'docker';
    }
    return 'text';
  }
  const normalized = extension.trim().toLowerCase();
  const map: Record<string, string> = {
    js: 'javascript',
    jsx: 'jsx',
    ts: 'typescript',
    tsx: 'tsx',
    html: 'html',
    htm: 'html',
    md: 'markdown',
    markdown: 'markdown',
    yml: 'yaml',
    yaml: 'yaml',
    sh: 'bash',
    bash: 'bash',
    zsh: 'bash',
    c: 'c',
    cpp: 'cpp',
    cc: 'cpp',
    cxx: 'cpp',
    h: 'c',
    hpp: 'cpp',
    hxx: 'cpp',
    cs: 'csharp',
    css: 'css',
    scss: 'scss',
    json: 'json',
    go: 'go',
    java: 'java',
    kt: 'kotlin',
    kts: 'kotlin',
    php: 'php',
    py: 'python',
    rb: 'ruby',
    rs: 'rust',
    sql: 'sql',
    swift: 'swift',
    diff: 'diff',
  };
  return map[normalized] ?? normalized;
};

const stripBackgroundStyles = (style: CSSProperties | undefined) => {
  if (!style) {
    return undefined;
  }
  const {
    color,
    fontStyle,
    fontWeight,
    textDecorationLine,
    textShadow,
    opacity,
  } = style;
  return {
    color,
    fontStyle,
    fontWeight,
    textDecorationLine,
    textShadow,
    opacity,
  } as CSSProperties;
};

const createPrismTokenMap = (theme: PrismTheme) => {
  const map = new Map<string, CSSProperties>();
  theme.styles.forEach((entry) => {
    const style = stripBackgroundStyles(entry.style);
    entry.types.forEach((type) => {
      if (style) {
        map.set(type, style);
      }
    });
  });
  return map;
};

const buildPrismTokens = (code: string, language: string) => {
  const normalized = code.replace(/\r\n/g, '\n');
  if (!normalized) {
    return [];
  }
  const grammar = Prism.languages[language];
  if (!grammar) {
    return null;
  }
  const prismTokens = Prism.tokenize(normalized, grammar) as Array<
    string | PrismToken
  >;
  const lines = normalizeTokens(prismTokens);
  return lines.map((line) =>
    line.map<PrismTokenNode>((token) => ({
      type: 'prism',
      value: token.content,
      prismTypes: token.types,
    })),
  );
};

export default function CodeDiffViewer({
  codeA,
  codeB,
  filename,
  showHeader = true,
  showLineNumbers = true,
  viewType = 'split',
  theme,
  titleMeta,
  headerMeta,
  showLanguage = true,
  widgets,
  renderGutter,
  gutterEvents,
  codeEvents,
  lineClassName,
  fileIcon,
  collapsed,
  onToggleCollapse,
  frameRadius = 8,
}: CodeDiffViewerProps) {
  const tRepo = useTranslations('repository');
  const { token } = antdTheme.useToken();
  const resolvedTheme = {
    background: token.colorBgContainer,
    text: token.colorText,
    selectionBackground: token.colorPrimaryBg,
    selectionText: token.colorText,
    gutterInsertBackground: token.colorSuccessBg,
    gutterInsertText: token.colorText,
    gutterDeleteBackground: token.colorErrorBg,
    gutterDeleteText: token.colorText,
    gutterSelectedBackground: token.colorFillSecondary,
    gutterSelectedText: token.colorText,
    codeInsertBackground: token.colorSuccessBg,
    codeInsertText: token.colorText,
    codeDeleteBackground: token.colorErrorBg,
    codeDeleteText: token.colorText,
    codeInsertEditBackground: token.colorSuccessBgHover,
    codeInsertEditText: token.colorText,
    codeDeleteEditBackground: token.colorErrorBgHover,
    codeDeleteEditText: token.colorText,
    codeSelectedBackground: token.colorFillSecondary,
    codeSelectedText: token.colorText,
    omitGutterLine: token.colorError,
    fontFamily: 'var(--font-family-code-stack)',
    fontSize: '12px',
    headerBackground: token.colorFillQuaternary,
    headerText: token.colorText,
    headerSubtleText: token.colorTextSecondary,
    borderColor: token.colorBorderSecondary,
    ...theme,
  };

  const normalizedLanguage = useMemo(
    () => normalizeLanguageName(filename),
    [filename],
  );
  const [languageReady, setLanguageReady] = useState(() => {
    if (!prismLanguageLoaders[normalizedLanguage]) {
      return true;
    }
    return !!Prism.languages[normalizedLanguage];
  });
  useEffect(() => {
    let cancelled = false;
    if (!prismLanguageLoaders[normalizedLanguage]) {
      setLanguageReady(true);
      return () => {
        cancelled = true;
      };
    }
    const alreadyLoaded = !!Prism.languages[normalizedLanguage];
    setLanguageReady(alreadyLoaded);
    if (!alreadyLoaded) {
      loadPrismLanguage(normalizedLanguage).then(() => {
        if (!cancelled) {
          setLanguageReady(!!Prism.languages[normalizedLanguage]);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [normalizedLanguage]);
  const { hunks, diffType } = useMemo(
    () => buildDiffData(codeA, codeB),
    [codeA, codeB],
  );
  const oldSourceLines = useMemo(
    () => (codeA.length > 0 ? codeA.replace(/\r\n/g, '\n').split('\n') : []),
    [codeA],
  );
  const [renderingHunks, expandRange] = useSourceExpansion(hunks, oldSourceLines);

  const { resolvedThemeMode } = useThemeOverride();
  const prismTheme = resolvedThemeMode === 'dark' ? darkDiffTheme : themes.github;
  const prismTokenStyles = useMemo(
    () => createPrismTokenMap(prismTheme),
    [prismTheme],
  );
  const prismTokens = useMemo(() => {
    if (!languageReady) {
      return null;
    }
    const oldTokens = buildPrismTokens(codeA, normalizedLanguage);
    const newTokens = buildPrismTokens(codeB, normalizedLanguage);
    if (!oldTokens || !newTokens) {
      return null;
    }
    return {
      old: oldTokens,
      new: newTokens,
    };
  }, [codeA, codeB, languageReady, normalizedLanguage]);

  const renderPrismToken = useCallback<RenderToken>(
    (token, defaultRenderToken, i) => {
      if (token.type === 'prism') {
        const prismToken = token as PrismTokenNode;
        const tokenStyle = prismToken.prismTypes.reduce<CSSProperties>(
          (acc, type) => {
            const style = prismTokenStyles.get(type);
            return style ? { ...acc, ...style } : acc;
          },
          {},
        );
        return (
          <span key={i} style={tokenStyle}>
            {prismToken.value}
          </span>
        );
      }
      if (token.type === 'text') {
        return token.value as string;
      }
      return defaultRenderToken(token, i);
    },
    [prismTokenStyles],
  );

  const diffVars: CSSProperties &
    Record<`--${string}`, string | undefined> = {
    '--diff-background-color': resolvedTheme.background,
    '--diff-text-color': resolvedTheme.text,
    '--diff-selection-background-color': resolvedTheme.selectionBackground,
    '--diff-selection-text-color': resolvedTheme.selectionText,
    '--diff-gutter-insert-background-color': resolvedTheme.gutterInsertBackground,
    '--diff-gutter-insert-text-color': resolvedTheme.gutterInsertText,
    '--diff-gutter-delete-background-color': resolvedTheme.gutterDeleteBackground,
    '--diff-gutter-delete-text-color': resolvedTheme.gutterDeleteText,
    '--diff-gutter-selected-background-color': resolvedTheme.gutterSelectedBackground,
    '--diff-gutter-selected-text-color': resolvedTheme.gutterSelectedText,
    '--diff-code-insert-background-color': resolvedTheme.codeInsertBackground,
    '--diff-code-insert-text-color': resolvedTheme.codeInsertText,
    '--diff-code-delete-background-color': resolvedTheme.codeDeleteBackground,
    '--diff-code-delete-text-color': resolvedTheme.codeDeleteText,
    '--diff-code-insert-edit-background-color':
      resolvedTheme.codeInsertEditBackground,
    '--diff-code-insert-edit-text-color': resolvedTheme.codeInsertEditText,
    '--diff-code-delete-edit-background-color':
      resolvedTheme.codeDeleteEditBackground,
    '--diff-code-delete-edit-text-color': resolvedTheme.codeDeleteEditText,
    '--diff-code-selected-background-color': resolvedTheme.codeSelectedBackground,
    '--diff-code-selected-text-color': resolvedTheme.codeSelectedText,
    '--diff-omit-gutter-line-color': resolvedTheme.omitGutterLine,
    '--diff-color-border-subtle': resolvedTheme.borderColor,
    '--diff-font-family': resolvedTheme.fontFamily,
  };
  const resolvedRenderGutter: RenderGutter | undefined = !showLineNumbers && !renderGutter
    ? (({ change, side }) => {
        if (side === 'new' && change.type === 'insert') {
          return '+';
        }
        if (side === 'old' && change.type === 'delete') {
          return '-';
        }
        return '';
      })
    : renderGutter;
  const resolvedGutterClassName = !showLineNumbers
    ? styles.gutterMarkerOnly
    : undefined;
  const resolvedDiffClassName = !showLineNumbers
    ? styles.diffMarkerOnly
    : undefined;
  return (
    <Flex vertical gap={0} style={{ width: '100%' }}>
      {showHeader ? (
        <Flex
          justify="space-between"
          align="center"
          style={{
            width: '100%',
            padding: '12px 16px',
            borderTop: `1px solid ${resolvedTheme.borderColor}`,
            borderRight: `1px solid ${resolvedTheme.borderColor}`,
            borderBottom: collapsed ? `1px solid ${resolvedTheme.borderColor}` : 'none',
            borderLeft: `1px solid ${resolvedTheme.borderColor}`,
            background: resolvedTheme.headerBackground,
            borderTopLeftRadius: frameRadius,
            borderTopRightRadius: frameRadius,
            borderBottomLeftRadius: collapsed ? frameRadius : 0,
            borderBottomRightRadius: collapsed ? frameRadius : 0,
            cursor: onToggleCollapse ? 'pointer' : undefined,
          }}
          onClick={onToggleCollapse}
        >
          <Flex align="center" gap={8}>
            {onToggleCollapse ? (
              <Button
                type="text"
                size="small"
                icon={collapsed ? <RightOutlined /> : <DownOutlined />}
                style={{ width: 20, minWidth: 20, height: 20, padding: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCollapse();
                }}
              />
            ) : null}
            {fileIcon}
            <Typography.Text style={{ color: resolvedTheme.headerText }} strong>
              {filename || 'Untitled'}
            </Typography.Text>
            {titleMeta}
          </Flex>
          <Flex align="center" gap={8}>
            {headerMeta}
            {showLanguage ? (
              <Typography.Text style={{ color: resolvedTheme.headerSubtleText }}>
                {normalizedLanguage}
              </Typography.Text>
            ) : null}
          </Flex>
        </Flex>
      ) : null}
      {collapsed ? null : (
        <div
          style={{
            width: '100%',
            border: `1px solid ${resolvedTheme.borderColor}`,
            borderTop: showHeader ? `1px solid ${resolvedTheme.borderColor}` : `1px solid ${resolvedTheme.borderColor}`,
            borderTopLeftRadius: showHeader ? 0 : frameRadius,
            borderTopRightRadius: showHeader ? 0 : frameRadius,
            borderBottomLeftRadius: frameRadius,
            borderBottomRightRadius: frameRadius,
            overflow: 'hidden',
            fontSize: resolvedTheme.fontSize,
            ...diffVars,
          }}
          data-language={normalizedLanguage}
        >
          {hunks.length === 0 ? (
            <div style={{ padding: '24px 16px' }}>
              <Empty image={(<RepositoryEmptyStateImage />)} description={tRepo('noDiff')} />
            </div>
          ) : (
            <Diff
              viewType={viewType}
              className={resolvedDiffClassName}
              diffType={diffType}
              hunks={renderingHunks}
              tokens={prismTokens ?? undefined}
              renderToken={prismTokens ? renderPrismToken : undefined}
              widgets={widgets}
              gutterClassName={resolvedGutterClassName}
              renderGutter={resolvedRenderGutter}
              gutterEvents={gutterEvents}
              codeEvents={codeEvents}
              lineClassName={lineClassName}
            >
              {(nextHunks) => {
                const elements: ReactElement[] = [];
                const renderCollapsedDecoration = (
                  key: string,
                  start: number,
                  end: number,
                  collapsedLines: number,
                  icon: ReactNode,
                ): ReactElement | null => {
                  if (collapsedLines <= 0 || start >= end) {
                    return null;
                  }

                  return (
                    <Decoration key={key}>
                      <Button
                        type="text"
                        size="small"
                        icon={icon}
                        onClick={() => expandRange(start, end)}
                        style={{ width: 28, minWidth: 28, height: 28, padding: 0 }}
                        aria-label={`Expand ${collapsedLines} hidden lines`}
                      />
                      <button
                        type="button"
                        onClick={() => expandRange(start, end)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          minHeight: 28,
                          padding: '0 16px',
                          border: 0,
                          background: resolvedTheme.headerBackground,
                          color: resolvedTheme.headerSubtleText,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span style={{ fontSize: 12 }}>{collapsedLines} hidden lines</span>
                      </button>
                    </Decoration>
                  );
                };

                nextHunks.forEach((hunk, index) => {
                  const previousHunk = index > 0 ? nextHunks[index - 1] : null;
                  const collapsedLines = getCollapsedLinesCountBetween(previousHunk, hunk);
                  const collapsedStart = previousHunk ? previousHunk.oldStart + previousHunk.oldLines : 1;
                  const collapsedEnd = hunk.oldStart;
                  const decoration = renderCollapsedDecoration(
                    `collapsed-${index}`,
                    collapsedStart,
                    collapsedEnd,
                    collapsedLines,
                    previousHunk ? <VerticalAlignOutOutlined /> : <VerticalAlignTopOutlined />,
                  );
                  if (decoration) {
                    elements.push(decoration);
                  }
                  elements.push(<Hunk key={`${hunk.content}-${index}`} hunk={hunk} />);
                });

                const lastHunk = nextHunks[nextHunks.length - 1];
                const trailingStart = lastHunk ? lastHunk.oldStart + lastHunk.oldLines : 1;
                const trailingLines = oldSourceLines.length > 0
                  ? oldSourceLines.length - trailingStart + 1
                  : 0;
                const trailingDecoration = renderCollapsedDecoration(
                  'collapsed-tail',
                  trailingStart,
                  oldSourceLines.length + 1,
                  trailingLines,
                  <VerticalAlignBottomOutlined />,
                );
                if (trailingDecoration) {
                  elements.push(trailingDecoration);
                }

                return elements;
              }}
            </Diff>
          )}
        </div>
      )}
    </Flex>
  );
}
