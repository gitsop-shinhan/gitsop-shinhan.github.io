import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/layout/app-header/header-repository-search.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/layout/app-header/header-repository-search.module.css'),
  'utf8',
);

test('header repository search uses Figma-aligned input tokens and compact badge styling', () => {
  assert.match(source, /import type \{ CSSProperties \} from 'react';/);
  assert.match(source, /import \{ Input, Spin, theme \} from 'antd';/);
  assert.match(source, /import \{ useThemeOverride \} from '@\/lib\/providers\/theme-override-provider';/);
  assert.match(source, /import lightFigmaTokens from '@\/lib\/theme\/figmaTokens\.json';/);
  assert.match(source, /import darkFigmaTokens from '@\/lib\/theme\/figmaTokens\.dark\.json';/);
  assert.match(source, /const \{ token \} = theme\.useToken\(\);/);
  assert.match(source, /const extendedToken = token as ExtendedHeaderRepositorySearchToken;/);
  assert.match(source, /const \{ resolvedThemeMode \} = useThemeOverride\(\);/);
  assert.match(source, /const inputComponentTokens: HeaderRepositorySearchInputTokens = resolvedThemeMode === 'dark'/);
  assert.match(source, /const styleVars = useMemo<HeaderRepositorySearchStyleVars>\(\(\) => \(\{/);
  assert.match(source, /'--header-search-input-placeholder': inputComponentTokens\.colorTextPlaceholder,/);
  assert.match(source, /'--header-search-shortcut-bg': inputComponentTokens\.colorFillSecondary,/);
  assert.match(source, /const inputSemanticStyles = useMemo\(\(\) => \(\{/);
  assert.match(source, /height: inputComponentTokens\.controlHeight,/);
  assert.match(source, /paddingInline: inputComponentTokens\.paddingInline,/);
  assert.match(source, /borderRadius: extendedToken\.borderRadius999 \?\? 999,/);
  assert.match(source, /variant='borderless'/);
  assert.match(source, /styles=\{inputSemanticStyles\}/);
  assert.match(source, /classNames=\{\{\s*root: styles\.input,\s*input: styles\.inputElement,\s*\}\}/s);
  assert.match(source, /<div ref=\{containerRef\} className=\{styles\.root\} style=\{styleVars\}>/);
});

test('header repository search keeps the input compact and removes the shortcut badge border', () => {
  assert.doesNotMatch(cssSource, /\.inputDefault\s*\{/);
  assert.doesNotMatch(cssSource, /\.inputFilled\s*\{/);
  assert.doesNotMatch(cssSource, /height:\s*44px;/);
  assert.doesNotMatch(cssSource, /\.input:global\(\.ant-input-affix-wrapper-focused\)/);
  assert.doesNotMatch(cssSource, /\.input\s*\{[^}]*border:\s*0;/);
  assert.doesNotMatch(cssSource, /\.inputElement\s*\{[^}]*border:\s*0;/);
  assert.match(cssSource, /\.shortcutBadge\s*\{[\s\S]*width:\s*16px;/);
  assert.match(cssSource, /\.shortcutBadge\s*\{[\s\S]*padding:\s*0;/);
  assert.match(cssSource, /\.shortcutBadge\s*\{[\s\S]*border:\s*0;/);
  assert.match(cssSource, /\.shortcutBadge\s*\{[\s\S]*background:\s*var\(--header-search-shortcut-bg\);/);
});

test('search expands from its center on focus without resizing the header column', () => {
  const header = readFileSync(join(process.cwd(), 'src/components/layout/app-header/index.module.css'), 'utf8');
  assert.match(header, /--header-search-width:\s*360px;/);
  assert.match(cssSource, /\.root\s*\{[^}]*justify-content: center;[^}]*width: min\(var\(--header-search-width, 360px\), calc\(100vw - 24px\)\);/);
  assert.match(cssSource, /\.root\s*\{[^}]*max-width: 100%;[^}]*height: 36px;/);
  assert.match(cssSource, /\.field\s*\{[^}]*flex: none;[^}]*width: 100%;[^}]*transition: width/);
  assert.match(cssSource, /\.field:focus-within\s*\{[^}]*width: min\(520px, calc\(100vw - 24px\)\);/);
  assert.match(cssSource, /prefers-reduced-motion: reduce[^}]*transition: none;/);
  assert.doesNotMatch(cssSource, /\.panel\s*\{[^}]*(width|transform):/);
  assert.match(cssSource, /\.popup\s*\{[^}]*margin-top: 4px;/);
  assert.match(cssSource, /\.optionButton\s*\{[^}]*height: 36px;/);
  assert.match(source, /<SearchOutlined/);
  assert.match(source, /aria-selected=\{option === activeOption\}/);
});
