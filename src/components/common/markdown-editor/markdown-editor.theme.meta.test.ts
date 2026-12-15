import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const wrapperSource = readFileSync(
  join(process.cwd(), 'src/components/common/markdown-editor/markdown-editor-client.tsx'),
  'utf8',
);

const baseCssSource = readFileSync(
  join(process.cwd(), 'src/components/common/ckeditor/base-ckeditor.module.css'),
  'utf8',
);

const baseComponentSource = readFileSync(
  join(process.cwd(), 'src/components/common/ckeditor/base-ckeditor.tsx'),
  'utf8',
);

test('markdown editor delegates the shared chrome and theme handling to the base ckeditor', () => {
  assert.match(wrapperSource, /import BaseCkeditor from '\.\.\/ckeditor\/base-ckeditor';/);
  assert.match(wrapperSource, /<BaseCkeditor/);
  assert.match(wrapperSource, /showOutput=\{showMarkdownOutput\}/);
  assert.match(wrapperSource, /outputLabel=\{markdownOutputLabel\}/);
  assert.match(wrapperSource, /maxLength=\{maxLength\}/);
});

test('shared base bridges Ant theme tokens into local CSS variables', () => {
  assert.match(baseComponentSource, /const \{ token \} = theme\.useToken\(\);/);
  assert.match(baseComponentSource, /'--app-ckeditor-surface': token\.colorBgContainer,/);
  assert.match(baseComponentSource, /'--app-ckeditor-surface-subtle': token\.colorFillAlter \?\? token\.colorBgElevated \?\? token\.colorBgContainer,/);
  assert.match(baseComponentSource, /'--app-ckeditor-surface-elevated': token\.colorBgElevated \?\? token\.colorBgContainer,/);
  assert.match(baseComponentSource, /'--app-ckeditor-surface-disabled': token\.colorFillQuaternary \?\? token\.colorFillTertiary \?\? token\.colorFillAlter \?\? token\.colorBgContainer,/);
  assert.match(baseComponentSource, /'--app-ckeditor-border': token\.colorBorder,/);
  assert.match(baseComponentSource, /'--app-ckeditor-border-secondary': token\.colorBorderSecondary \?\? token\.colorBorder,/);
  assert.match(baseComponentSource, /'--app-ckeditor-text': token\.colorText,/);
  assert.match(baseComponentSource, /'--app-ckeditor-text-secondary': token\.colorTextSecondary,/);
  assert.match(baseComponentSource, /'--app-ckeditor-placeholder': token\.colorTextPlaceholder \?\? token\.colorTextTertiary \?\? token\.colorTextSecondary,/);
  assert.match(baseComponentSource, /'--app-ckeditor-focus-border': token\.colorPrimaryBorder \?\? token\.colorPrimary,/);
  assert.match(baseComponentSource, /'--app-ckeditor-button-hover-bg': token\.colorFillTertiary \?\? token\.colorFillSecondary \?\? token\.colorFillAlter,/);
  assert.match(baseComponentSource, /'--app-ckeditor-button-on-bg': token\.colorPrimaryBg,/);
  assert.match(baseComponentSource, /'--app-ckeditor-button-on-hover-bg': token\.colorPrimaryBgHover \?\? token\.colorPrimaryBg,/);
  assert.match(baseComponentSource, /'--app-ckeditor-button-on-text': token\.colorPrimary,/);
  assert.match(baseComponentSource, /'--app-ckeditor-link': token\.colorLink \?\? token\.colorPrimary,/);
  assert.match(baseComponentSource, /'--app-ckeditor-tooltip-surface': token\.colorBgSpotlight \?\? token\.colorText,/);
  assert.match(baseComponentSource, /'--app-ckeditor-tooltip-text': token\.colorTextLightSolid,/);
  assert.match(baseComponentSource, /'--app-ckeditor-danger': token\.colorError,/);
  assert.match(baseComponentSource, /'--app-ckeditor-font-family': token\.fontFamily,/);
  assert.match(baseComponentSource, /'--app-ckeditor-font-size': `\$\{token\.fontSize}px`,/);
  assert.match(baseComponentSource, /'--app-ckeditor-font-size-sm': `\$\{token\.fontSizeSM}px`,/);
  assert.match(baseComponentSource, /'--app-ckeditor-line-height': String\(token\.lineHeight\),/);
  assert.match(baseComponentSource, /'--app-ckeditor-radius-lg': `\$\{token\.borderRadiusLG}px`,/);
  assert.match(baseComponentSource, /'--app-ckeditor-radius-sm': `\$\{token\.borderRadiusSM}px`,/);
});

test('shared base syncs theme variables to the document root for CKEditor overlays', () => {
  assert.match(baseComponentSource, /const themeStyleVariables = useMemo\(/);
  assert.match(baseComponentSource, /const rootStyle = useMemo\(/);
  assert.match(baseComponentSource, /document\.documentElement\.classList\.add\(styles\.themeScope\);/);
  assert.match(baseComponentSource, /document\.documentElement\.classList\.remove\(styles\.themeScope\);/);
  assert.match(baseComponentSource, /document\.documentElement\.style\.setProperty\(name, String\(value\)\);/);
});

test('shared base css relies on token-backed variables instead of light-only hardcoded colors', () => {
  assert.doesNotMatch(baseCssSource, /#ffffff|#fafafa|#f0f0f0|#d7dde6/);
  assert.match(baseCssSource, /--ck-border-radius:\s*var\(--app-ckeditor-radius-sm\);/);
  assert.match(baseCssSource, /--ck-font-face:\s*var\(--app-ckeditor-font-family\);/);
  assert.match(baseCssSource, /--ck-font-size-base:\s*var\(--app-ckeditor-font-size-sm\);/);
  assert.match(baseCssSource, /--ck-color-base-foreground:\s*var\(--app-ckeditor-surface-subtle\);/);
  assert.match(baseCssSource, /--ck-color-base-background:\s*var\(--app-ckeditor-surface\);/);
  assert.match(baseCssSource, /--ck-color-base-border:\s*var\(--app-ckeditor-border\);/);
  assert.match(baseCssSource, /--ck-color-base-text:\s*var\(--app-ckeditor-text\);/);
  assert.match(baseCssSource, /--ck-color-focus-border:\s*var\(--app-ckeditor-focus-border\);/);
  assert.match(baseCssSource, /--ck-color-focus-outer-shadow:\s*color-mix\(in srgb, var\(--app-ckeditor-focus-border\) 18%, transparent\);/);
  assert.match(baseCssSource, /--ck-color-shadow-drop:\s*color-mix\(in srgb, var\(--app-ckeditor-text\) 18%, transparent\);/);
  assert.match(baseCssSource, /--ck-color-shadow-drop-active:\s*color-mix\(in srgb, var\(--app-ckeditor-text\) 26%, transparent\);/);
  assert.match(baseCssSource, /--ck-color-toolbar-background:\s*var\(--app-ckeditor-surface\);/);
  assert.match(baseCssSource, /--ck-color-toolbar-border:\s*var\(--app-ckeditor-border\);/);
  assert.match(baseCssSource, /--ck-color-dialog-background:\s*var\(--app-ckeditor-surface-elevated\);/);
  assert.match(baseCssSource, /--ck-color-dialog-form-header-border:\s*var\(--app-ckeditor-border\);/);
  assert.match(baseCssSource, /--ck-color-input-background:\s*var\(--app-ckeditor-surface\);/);
  assert.match(baseCssSource, /--ck-color-input-border:\s*var\(--app-ckeditor-border\);/);
  assert.match(baseCssSource, /--ck-color-input-error-border:\s*var\(--app-ckeditor-danger\);/);
  assert.match(baseCssSource, /--ck-color-input-text:\s*var\(--app-ckeditor-text\);/);
  assert.match(baseCssSource, /--ck-color-input-disabled-background:\s*var\(--app-ckeditor-surface-disabled\);/);
  assert.match(baseCssSource, /--ck-color-input-disabled-border:\s*var\(--app-ckeditor-border\);/);
  assert.match(baseCssSource, /--ck-color-input-disabled-text:\s*var\(--app-ckeditor-text-secondary\);/);
  assert.match(baseCssSource, /--ck-color-button-default-hover-background:\s*var\(--app-ckeditor-button-hover-bg\);/);
  assert.match(baseCssSource, /--ck-color-split-button-hover-background:\s*var\(--app-ckeditor-button-on-bg\);/);
  assert.match(baseCssSource, /--ck-color-split-button-hover-border:\s*var\(--app-ckeditor-border-secondary\);/);
  assert.match(baseCssSource, /--ck-color-button-on-background:\s*var\(--app-ckeditor-button-on-bg\);/);
  assert.match(baseCssSource, /--ck-color-button-on-color:\s*var\(--app-ckeditor-button-on-text\);/);
  assert.match(baseCssSource, /--ck-color-dropdown-panel-background:\s*var\(--app-ckeditor-surface-elevated\);/);
  assert.match(baseCssSource, /--ck-color-panel-background:\s*var\(--app-ckeditor-surface-elevated\);/);
  assert.match(baseCssSource, /--ck-color-list-button-on-background:\s*var\(--app-ckeditor-button-on-bg\);/);
  assert.match(baseCssSource, /--ck-color-list-button-on-background-focus:\s*var\(--app-ckeditor-button-on-hover-bg\);/);
  assert.match(baseCssSource, /--ck-color-list-button-on-text:\s*var\(--app-ckeditor-button-on-text\);/);
  assert.match(baseCssSource, /--ck-color-tooltip-background:\s*var\(--app-ckeditor-tooltip-surface\);/);
  assert.match(baseCssSource, /--ck-color-tooltip-text:\s*var\(--app-ckeditor-tooltip-text\);/);
  assert.match(baseCssSource, /--ck-color-engine-placeholder-text:\s*var\(--app-ckeditor-placeholder\);/);
  assert.match(baseCssSource, /--ck-color-link-default:\s*var\(--app-ckeditor-link\);/);
  assert.match(baseCssSource, /--ck-color-link-selected-background:\s*var\(--app-ckeditor-button-on-bg\);/);
  assert.match(baseCssSource, /--ck-color-link-fake-selection:\s*color-mix\(in srgb, var\(--app-ckeditor-focus-border\) 28%, transparent\);/);
  assert.match(baseCssSource, /--ck-content-font-color:\s*var\(--app-ckeditor-text\);/);
  assert.match(baseCssSource, /--ck-content-font-size:\s*var\(--app-ckeditor-font-size\);/);
  assert.match(baseCssSource, /--ck-content-line-height:\s*var\(--app-ckeditor-line-height\);/);
});

test('shared base styles feature UI overlays and content affordances for dark mode', () => {
  assert.match(
    baseCssSource,
    /\.themeScope\s*\{[\s\S]*--ck-color-button-default-hover-background:\s*var\(--app-ckeditor-button-hover-bg\);[\s\S]*--ck-color-list-button-hover-background:\s*var\(--app-ckeditor-button-hover-bg\);[\s\S]*--ck-color-list-button-on-background-focus:\s*var\(--app-ckeditor-button-on-hover-bg\);[\s\S]*}/,
  );
  assert.match(
    baseCssSource,
    /\.themeScope :global\(\.ck\.ck-balloon-panel\)\s*\{[^}]*background:\s*var\(--app-ckeditor-surface-elevated\);[^}]*}/,
  );
  assert.match(
    baseCssSource,
    /\.themeScope :global\(\.ck\.ck-input\)\s*\{[^}]*background:\s*var\(--app-ckeditor-surface\);[^}]*color:\s*var\(--app-ckeditor-text\);[^}]*}/,
  );
  assert.match(
    baseCssSource,
    /\.editor :global\(\.ck\.ck-editor__editable a\)\s*\{[^}]*color:\s*var\(--app-ckeditor-link\);[^}]*}/,
  );
  assert.match(
    baseCssSource,
    /\.editor :global\(\.ck-content pre\)\s*\{[^}]*background:\s*var\(--app-ckeditor-surface-subtle\);[^}]*border:\s*1px solid var\(--app-ckeditor-border-secondary\);[^}]*}/,
  );
});
