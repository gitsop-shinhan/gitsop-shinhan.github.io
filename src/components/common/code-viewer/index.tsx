'use client';

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { theme } from 'antd';
import { Prism, normalizeTokens, themes } from 'prism-react-renderer';
import type { PrismTheme } from 'prism-react-renderer';
import type { Token as PrismToken } from 'prismjs';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import styles from './code-viewer.module.css';

/* ── Prism language helpers ── */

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
  if (Prism.languages[language]) return Promise.resolve();
  const loader = prismLanguageLoaders[language];
  if (!loader) return Promise.resolve();
  const existing = prismLanguagePromises.get(language);
  if (existing) return existing;
  const promise = (async () => {
    (globalThis as { Prism?: typeof Prism }).Prism = Prism;
    await loader();
  })().catch(() => {});
  prismLanguagePromises.set(language, promise);
  return promise;
};

const normalizeLanguageName = (filename: string): string => {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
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
  return map[ext] ?? ext;
};

/* ── Prism token / theme helpers ── */

const stripBackgroundStyles = (style: CSSProperties | undefined) => {
  if (!style) return undefined;
  const { color, fontStyle, fontWeight, textDecorationLine, textShadow, opacity } = style;
  return { color, fontStyle, fontWeight, textDecorationLine, textShadow, opacity } as CSSProperties;
};

const createPrismTokenMap = (theme: PrismTheme) => {
  const map = new Map<string, CSSProperties>();
  theme.styles.forEach((entry) => {
    const style = stripBackgroundStyles(entry.style);
    entry.types.forEach((type) => {
      if (style) map.set(type, style);
    });
  });
  return map;
};

const buildPrismTokens = (code: string, language: string) => {
  const normalized = code.replace(/\r\n/g, '\n');
  if (!normalized) return [];
  const grammar = Prism.languages[language];
  if (!grammar) return null;
  const prismTokens = Prism.tokenize(normalized, grammar) as Array<string | PrismToken>;
  return normalizeTokens(prismTokens);
};

type CodeViewerThemeMode = 'light' | 'dark';
type ExtendedAliasToken = ReturnType<typeof theme.useToken>['token'] & {
  colorBorderSecondary?: string;
  shiColorNeutral2?: string;
};
type CodeViewerStyleVars = CSSProperties & Record<
  | '--code-viewer-bg'
  | '--code-viewer-text'
  | '--code-viewer-line-border'
  | '--code-viewer-line-number'
  | '--code-viewer-radius',
  string
>;

/* ── Component ── */

export interface CodeViewerProps {
  content: string;
  filename?: string;
  className?: string;
}

export default function CodeViewer({ content, filename, className }: CodeViewerProps) {
  const { token } = theme.useToken();
  const extendedToken = token as ExtendedAliasToken;
  const { resolvedThemeMode } = useThemeOverride();
  const themeMode: CodeViewerThemeMode =
    resolvedThemeMode === 'dark' ? 'dark' : 'light';

  const prismTheme = useMemo<PrismTheme>(
    () => (themeMode === 'dark' ? themes.oneDark : themes.github),
    [themeMode],
  );

  const prismTokenStyles = useMemo(
    () => createPrismTokenMap(prismTheme),
    [prismTheme],
  );

  const normalizedLanguage = useMemo(
    () => (filename ? normalizeLanguageName(filename) : ''),
    [filename],
  );

  const [languageReady, setLanguageReady] = useState(() => {
    if (!normalizedLanguage || !prismLanguageLoaders[normalizedLanguage]) return true;
    return !!Prism.languages[normalizedLanguage];
  });

  useEffect(() => {
    if (!normalizedLanguage) {
      setLanguageReady(true);
      return;
    }
    if (!prismLanguageLoaders[normalizedLanguage]) {
      setLanguageReady(true);
      return;
    }
    const alreadyLoaded = !!Prism.languages[normalizedLanguage];
    setLanguageReady(alreadyLoaded);
    if (!alreadyLoaded) {
      let cancelled = false;
      loadPrismLanguage(normalizedLanguage).then(() => {
        if (!cancelled) setLanguageReady(!!Prism.languages[normalizedLanguage]);
      });
      return () => { cancelled = true; };
    }
  }, [normalizedLanguage]);

  const tokenLines = useMemo(() => {
    if (!content || !languageReady || !normalizedLanguage) return null;
    return buildPrismTokens(content, normalizedLanguage);
  }, [content, languageReady, normalizedLanguage]);

  const lines = useMemo(() => {
    if (!content) return [];
    return content.replace(/\r\n/g, '\n').split('\n');
  }, [content]);
  const styleVars = useMemo<CodeViewerStyleVars>(() => ({
    '--code-viewer-bg': 'transparent',
    '--code-viewer-text': token.colorText,
    '--code-viewer-line-border':
      extendedToken.shiColorNeutral2
      ?? extendedToken.colorBorderSecondary
      ?? token.colorBorder,
    '--code-viewer-line-number': token.colorTextSecondary,
    '--code-viewer-radius': `${token.borderRadius}px`,
  }), [extendedToken, token]);

  if (lines.length === 0) return null;

  return (
    <div
      className={`${styles.container}${className ? ` ${className}` : ''}`}
      style={styleVars}
    >
      {lines.map((line, index) => (
        <div key={`line-${index}`} className={styles.line}>
          <div className={styles.lineNumber}>{index + 1}</div>
          <pre className={styles.lineContent}>
            {tokenLines && tokenLines[index]
              ? tokenLines[index].map((token, ti) => {
                  const tokenStyle = token.types.reduce<CSSProperties>((acc, type) => {
                    const s = prismTokenStyles.get(type);
                    return s ? { ...acc, ...s } : acc;
                  }, {});
                  return (
                    <span key={ti} style={tokenStyle}>
                      {token.content}
                    </span>
                  );
                })
              : line || '\u00A0'}
          </pre>
        </div>
      ))}
    </div>
  );
}
