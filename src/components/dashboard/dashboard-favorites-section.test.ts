import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardPageTsx = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.tsx'),
  'utf8',
);

const dashboardPageCss = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.module.css'),
  'utf8',
);

test('dashboard favorites section uses a dedicated shell and antd action button styling', () => {
  assert.match(dashboardPageTsx, /import\s+\{\s*DownOutlined,\s*UpOutlined\s*\}\s+from '@\/components\/common\/icons';/);
  assert.doesNotMatch(dashboardPageTsx, /CaretDownOutlined/);
  assert.match(dashboardPageTsx, /className=\{\`\$\{styles\.favoritesSectionShell\} \$\{styles\.moduleReveal\} \$\{styles\.revealFavorites\}\`\}/);
  assert.match(dashboardPageTsx, /className=\{styles\.favoritesSectionHeader\}/);
  assert.match(dashboardPageTsx, /className=\{\`\$\{styles\.sectionTitle\} \$\{styles\.favoritesSectionTitle\}\`\}/);
  assert.match(dashboardPageTsx, /className=\{styles\.favoritesActionButton\}/);
  assert.match(dashboardPageTsx, /type='default'/);
  assert.match(dashboardPageTsx, /shape='round'/);
  assert.match(dashboardPageTsx, /iconPosition='end'/);
  assert.match(dashboardPageTsx, /icon=\{isFavoritesExpanded \? <UpOutlined \/> : <DownOutlined \/>\}/);
  assert.match(dashboardPageTsx, /iconSize:\s*17,/);

  const shellBlock = dashboardPageCss.match(/\.favoritesSectionShell\s*\{[^}]+\}/)?.[0] ?? '';
  const headerBlock = dashboardPageCss.match(/\.favoritesSectionHeader\s*\{[^}]+\}/)?.[0] ?? '';
  const titleBlock = dashboardPageCss.match(/\.favoritesSectionTitle:global\(\.ant-typography\)\s*\{[^}]+\}/)?.[0] ?? '';
  const actionButtonBlock = dashboardPageCss.match(/\.favoritesActionButton\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(shellBlock, /border-radius:\s*var\(--ant-border-radius-xxlg\);/);
  assert.match(shellBlock, /background:\s*var\(--ant-color-bg-card\);/);
  assert.match(shellBlock, /padding:\s*20px 24px 24px;/);
  assert.doesNotMatch(headerBlock, /margin-bottom:/);
  assert.match(titleBlock, /margin-bottom:\s*20px\s*!important;/);
  assert.match(actionButtonBlock, /height:\s*36px/);
  assert.match(actionButtonBlock, /align-self:\s*flex-start/);
  assert.match(actionButtonBlock, /margin-bottom:\s*20px\s*!important;/);
  assert.match(actionButtonBlock, /padding-inline:\s*12px/);
  assert.match(actionButtonBlock, /border-color:\s*var\(--color-border-strong\)/);
  assert.match(actionButtonBlock, /background:\s*var\(--color-bg-container\)/);
  assert.match(actionButtonBlock, /color:\s*var\(--color-text-primary\)/);
  assert.match(actionButtonBlock, /gap:\s*6px/);

  const actionButtonIconBlock = dashboardPageCss.match(/\.favoritesActionButton\s+:global\(\.ant-btn-icon\)\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(actionButtonIconBlock, /font-size:\s*16px/);

  const actionButtonHoverBlock = dashboardPageCss.match(/\.favoritesActionButton:hover,\s*\.favoritesActionButton:focus,\s*\.favoritesActionButton:active\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(actionButtonHoverBlock, /border-color:\s*var\(--ant-color-primary-border-hover\)/);
  assert.match(actionButtonHoverBlock, /background:\s*var\(--color-bg-container\)/);
  assert.match(actionButtonHoverBlock, /color:\s*var\(--color-text-primary\)/);
});
