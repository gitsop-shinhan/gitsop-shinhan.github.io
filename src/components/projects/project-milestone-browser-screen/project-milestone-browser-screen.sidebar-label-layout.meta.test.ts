import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/index.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css',
  ),
  'utf8',
);

test('timeline sidebar renders ticket codes below the title and omits milestone ids', () => {
  const sidebarTextGroupBlock = tsx.match(
    /<div className=\{styles\.timelineSidebarTextGroup\}>[\s\S]*?<\/div>\s*\{typeof row\.countBadge === 'number'/,
  )?.[0] ?? '';
  const milestoneBranch = sidebarTextGroupBlock.match(
    /row\.kind === 'milestone' \? \([\s\S]*?\) : isTicketRow/,
  )?.[0] ?? '';
  const ticketBranch = sidebarTextGroupBlock.match(
    /isTicketRow \? \([\s\S]*?\) : \(/,
  )?.[0] ?? '';

  assert.doesNotMatch(milestoneBranch, /row\.secondaryLabel/);
  assert.match(
    ticketBranch,
    /<span className=\{styles\.timelineSidebarTicketButton\}>[\s\S]*?<span className=\{styles\.timelineSidebarTicketTitle\}>\s*\{row\.label\}\s*<\/span>[\s\S]*?row\.secondaryLabel \? \(\s*<span className=\{styles\.timelineSidebarTicketCode\}>\s*\{row\.secondaryLabel\}\s*<\/span>\s*\) : null[\s\S]*?<\/span>/,
  );

  const textGroupBlock = css.match(/\.timelineSidebarTextGroup\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  const ticketButtonBlock = css.match(/\.timelineSidebarTicketButton\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  const ticketTitleBlock = css.match(/\.timelineSidebarTicketTitle\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  const ticketCodeBlock = css.match(/\.timelineSidebarTicketCode\s*\{[\s\S]*?\n\}/)?.[0] ?? '';

  assert.match(textGroupBlock, /flex-direction:\s*column;/);
  assert.match(textGroupBlock, /align-items:\s*flex-start;/);
  assert.match(ticketButtonBlock, /flex-direction:\s*column;/);
  assert.match(ticketButtonBlock, /align-items:\s*flex-start;/);
  assert.match(ticketTitleBlock, /line-height:\s*20px;/);
  assert.match(ticketCodeBlock, /font-size:\s*12px;/);
  assert.match(ticketCodeBlock, /line-height:\s*16px;/);
});
