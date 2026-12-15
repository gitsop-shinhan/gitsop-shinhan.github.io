import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/layout/app-header/header-quick-links.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/layout/app-header/header-quick-links.module.css'),
  'utf8',
);

test('header quick links always append the legacy mattermost shortcut last', () => {
  assert.match(source, /const LEGACY_MATTERMOST_QUICK_LINK/);
  assert.match(source, /const getAbsoluteMattermostHref = \(\) => \{/);
  assert.match(source, /const \{ protocol, host \} = window\.location;/);
  assert.match(source, /return `\$\{protocol\}\/\/\$\{host\}\/mattermost`;/);
  assert.match(source, /const \[legacyMattermostHref, setLegacyMattermostHref\] = useState\(LEGACY_MATTERMOST_QUICK_LINK\.href\);/);
  assert.match(source, /useEffect\(\(\) => \{\s*setLegacyMattermostHref\(getAbsoluteMattermostHref\(\)\);\s*\}, \[\]\);/);
  assert.match(source, /imageSrc:\s*HeaderQuickLinkPowerImage/);
  assert.match(source, /\.\.\.items,\s*\{\s*\.\.\.LEGACY_MATTERMOST_QUICK_LINK,\s*href:\s*legacyMattermostHref,?\s*\}/);
  assert.doesNotMatch(source, /import\s+Link\s+from\s+'next\/link';/);
  assert.match(source, /<a[\s\S]+href=\{sitePath\(item\.href\)\}/);
});

test('header quick link environment actions use antd button href navigation instead of window.open', () => {
  assert.match(source, /<Button[\s\S]+href=\{button\.url && sitePath\(button\.url\)\}/);
  assert.match(source, /target=\{button\.url \? '_blank' : undefined\}/);
  assert.match(source, /rel=\{button\.url \? 'noopener noreferrer' : undefined\}/);
  assert.doesNotMatch(source, /window\.open\(button\.url,\s*'_blank',\s*'noopener,noreferrer'\)/);
});

test('header quick link panel includes the figma pointer arrow above the popup', () => {
  assert.match(css, /\.panel::before\s*\{/);
  assert.match(css, /top:\s*-7px;/);
  assert.match(css, /left:\s*50%;/);
  assert.match(css, /transform:\s*translateX\(-50%\)\s*rotate\(45deg\);/);
});

test('header quick link panel is centered below the selected icon', () => {
  const panelBlock = css.match(/\.panel\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(panelBlock, /left:\s*50%;/);
  assert.match(panelBlock, /right:\s*auto;/);
  assert.match(panelBlock, /transform:\s*translateX\(-50%\);/);
});

test('header quick link avatars and initials fill the full 36px circular button', () => {
  assert.match(source, /<Avatar[\s\S]*size=\{36\}[\s\S]*className=\{styles\.avatarFrame\}/);
  assert.match(css, /\.avatarFrame\s*\{[\s\S]*width:\s*36px;[\s\S]*height:\s*36px;/);
  assert.match(css, /\.initialsBadge\s*\{[\s\S]*width:\s*36px;[\s\S]*height:\s*36px;/);
});
