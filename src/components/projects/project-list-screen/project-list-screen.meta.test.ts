import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-list-screen/index.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-list-screen/project-list-screen.module.css',
  ),
  'utf8',
);

const projectListSearchBuilderSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-list-screen/project-list-search-builder.tsx',
  ),
  'utf8',
);

const criteriaSearchBuilderSource = readFileSync(
  join(
    process.cwd(),
    'src/components/common/criteria-search-builder/index.tsx',
  ),
  'utf8',
);

test('project list tab counts rely on Ant badge semantics instead of local badge overrides', () => {
  assert.match(tsx, /from ['"]@\/components\/common\/tab-count-badge['"]/);
  assert.match(tsx, /<TabCountBadge[\s\S]*?count=\{tab\.count\}[\s\S]*?active=\{activeTab === tab\.key\}/);
  assert.doesNotMatch(tsx, /\bBadge\b/);
  assert.doesNotMatch(tsx, /styles=\{\{[\s\S]*?indicator:/);
  assert.doesNotMatch(tsx, /<Tag[\s\S]*?tab\.count/);

  const countBadgeBlock = css.match(/\.tabCountBadge\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(countBadgeBlock, /display:\s*inline-flex/);
  assert.match(countBadgeBlock, /flex-shrink:\s*0/);
  assert.doesNotMatch(countBadgeBlock, /background:/);
  assert.doesNotMatch(countBadgeBlock, /color:/);
});

test('project list search builder applies the page-level search slot class to the shared criteria search builder root', () => {
  assert.match(tsx, /<ProjectListSearchBuilder[\s\S]*className=\{styles\.searchInput\}/);
  assert.match(projectListSearchBuilderSource, /className\?:\s*string;/);
  assert.match(projectListSearchBuilderSource, /<CriteriaSearchBuilder[\s\S]*className=\{className\}/);
  assert.match(criteriaSearchBuilderSource, /className\?:\s*string;/);
  assert.match(criteriaSearchBuilderSource, /className=\{className \? `\$\{styles\.root\} \$\{className\}` : styles\.root\}/);
  assert.match(css, /\.searchInput\s*\{[\s\S]*flex:\s*1 1 0;[\s\S]*width:\s*auto;[\s\S]*min-width:\s*0;[\s\S]*max-width:\s*none;/);
});

test('project list control row lets the right-aligned search area consume the remaining width with or without tabs', () => {
  assert.match(tsx, /<div className=\{styles\.controlRow\}>/);
  assert.doesNotMatch(tsx, /\)\s*:\s*<div\s*\/>/);
  assert.match(css, /\.controlRow\s*\{[\s\S]*display:\s*flex;[\s\S]*gap:\s*32px;[\s\S]*min-width:\s*0;/);
  assert.match(css, /\.controlActions\s*\{[\s\S]*justify-content:\s*flex-end;[\s\S]*flex:\s*1 1 auto;[\s\S]*margin-left:\s*auto;[\s\S]*min-width:\s*0;/);
});

test('project list tabs hide the default nav baseline while keeping the active tab underline', () => {
  const tabsNavBlock = css.match(/\.tabs\s*:global\(\.ant-tabs-nav\)\s*\{[^}]+\}/)?.[0] ?? '';
  const tabsNavBeforeBlock = css.match(/\.tabs\s*:global\(\.ant-tabs-nav::before\)\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(tabsNavBlock, /margin:\s*0\s*!important;/);
  assert.match(tabsNavBeforeBlock, /display:\s*none\s*!important/);
  assert.doesNotMatch(css, /\.tabs\s*:global\(\.ant-tabs-tab \+ \.ant-tabs-tab\)\s*\{/);
  assert.doesNotMatch(css, /\.tabs\s*:global\(\.ant-tabs-ink-bar\)\s*\{[\s\S]*display:\s*none\s*!important/s);
});

test('project list rows use the runtime Ant border token for visible separators', () => {
  const listItemBlock = css.match(/\.listItem\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(
    listItemBlock,
    /border-top:\s*1px solid var\(--ant-color-border-secondary,\s*var\(--color-border-strong\)\)/,
  );
  assert.doesNotMatch(listItemBlock, /--ant-colorBorderSecondary/);
});

test('project list period icon passes the runtime Ant colorIcon token directly to the svg icon', () => {
  const periodIconBlock = css.match(/\.periodIcon\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(
    tsx,
    /<CalendarOutlined\s+className=\{styles\.periodIcon\}\s+color="var\(--ant-color-icon,\s*#8c98aa\)"\s*\/>/,
  );
  assert.doesNotMatch(periodIconBlock, /color:/);
});

test('project list status filter select uses Button.defaultColor-based suffix icon color', () => {
  assert.match(tsx, /DownOutlined/);
  assert.match(tsx, /theme\.useToken\(\)/);
  assert.match(tsx, /useThemeOverride/);
  assert.match(tsx, /from ['"]@\/lib\/theme\/figmaTokens\.json['"]/);
  assert.match(tsx, /from ['"]@\/lib\/theme\/figmaTokens\.dark\.json['"]/);
  assert.match(tsx, /buttonComponentTokens\.defaultColor \?\? token\.colorText/);
  assert.match(tsx, /suffixIcon=\{statusFilterSuffixIcon\}/);
  assert.match(tsx, /<DownOutlined style=\{\{ color: statusFilterIconColor \}\} \/>/);
});

test('project list surface derives runtime theme colors and uses internal row list instead of Ant List/Card', () => {
  assert.match(tsx, /const pageBackgroundColor = token\.colorBgBase/);
  assert.match(
    tsx,
    /resolvedThemeMode === 'dark' \? darkFigmaTokens\.token\.colorBgBase : lightFigmaTokens\.token\.colorBgBase/,
  );
  assert.match(tsx, /const listSurfaceBackgroundColor = 'transparent'/);
  assert.match(tsx, /const listSurfaceBorderColor = token\.colorBorderSecondary/);
  assert.match(tsx, /<div className=\{styles\.screenViewport\} style=\{screenViewportStyle\}>/);
  assert.match(tsx, /<div className=\{styles\.listSurface\} style=\{listSurfaceStyle\}>/);
  assert.match(tsx, /<div className=\{styles\.list\}\s+role='list'>/);
  assert.match(tsx, /className=\{styles\.listItem\}\s+role='listitem'/);
  assert.doesNotMatch(tsx, /import\s*\{[\s\S]*\bList,\s*[\s\S]*\}\s*from ['"]antd['"]/);
  assert.doesNotMatch(tsx, /<List<PmsProjectRow>/);
  assert.doesNotMatch(tsx, /<Card className=\{styles\.listCard\}/);
  assert.doesNotMatch(tsx, /backgroundColor:\s*['"]#(?:[0-9a-fA-F]{3}){1,2}['"]/);
});

test('project list screen keeps global content-1604-fixed horizontal padding by using vertical-only spacing', () => {
  const screenBlock = css.match(/\.screen\s*\{[\s\S]*?\}/)?.[0] ?? '';

  assert.match(screenBlock, /gap:\s*var\(--ant-margin,\s*16px\);/);
  assert.match(screenBlock, /padding-top:\s*32px;/);
  assert.match(screenBlock, /padding-bottom:\s*24px;/);
  assert.doesNotMatch(screenBlock, /padding:\s*32px 0 24px;/);
});
