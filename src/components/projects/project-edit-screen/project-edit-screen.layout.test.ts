import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-edit-screen/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-edit-screen/project-edit-screen.module.css'),
  'utf8',
);

test('project edit screen keeps the date row on a 16px grid gap', () => {
  const dateRowBlock = cssSource.match(/\.dateRow\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(dateRowBlock, /display:\s*grid;/);
  assert.match(dateRowBlock, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/);
  assert.match(dateRowBlock, /gap:\s*16px;/);
});

test('project edit screen keeps the left and right columns separated by the 16px base margin token', () => {
  const formColumnsBlock = cssSource.match(/\.formColumns\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(formColumnsBlock, /display:\s*grid;/);
  assert.match(formColumnsBlock, /grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(280px,\s*380px\);/);
  assert.match(formColumnsBlock, /column-gap:\s*var\(--ant-margin,\s*16px\);/);
  assert.match(formColumnsBlock, /row-gap:\s*48px;/);
});

test('project edit screen stretches both date pickers to fill each grid column', () => {
  assert.match(
    screenSource,
    /import \{ CalendarOutlined \} from '@\/components\/common\/icons';/,
  );
  assert.match(
    screenSource,
    /const datePickerSuffixIcon = <CalendarOutlined color="var\(--ant-color-text,\s*#0d121a\)" \/>;/,
  );
  assert.match(
    screenSource,
    /<DatePicker[\s\S]*?placeholder=\{t\('projectStartDatePlaceholder'\)\}[\s\S]*?className=\{styles\.datePicker\}[\s\S]*?suffixIcon=\{datePickerSuffixIcon\}/,
  );
  assert.match(
    screenSource,
    /<DatePicker[\s\S]*?placeholder=\{t\('projectEndDatePlaceholder'\)\}[\s\S]*?className=\{styles\.datePicker\}[\s\S]*?suffixIcon=\{datePickerSuffixIcon\}/,
  );

  const datePickerBlock = cssSource.match(/\.datePicker\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(datePickerBlock, /width:\s*100%;/);
});

test('project edit screen removes the old full-width divider under the header', () => {
  assert.doesNotMatch(
    screenSource,
    /<Divider className=\{`\$\{styles\.sectionDivider\} \$\{styles\.headerDivider\}`\} \/>/,
  );
  assert.doesNotMatch(cssSource, /\.headerDivider\s*\{/);
});

test('project edit screen uses explicit spacing blocks instead of content-area gap so the form starts right below the header', () => {
  const contentAreaBlock = cssSource.match(/\.contentArea\s*\{[^}]+\}/)?.[0] ?? '';
  const headerAreaBlock = cssSource.match(/\.headerArea\s*\{[^}]+\}/)?.[0] ?? '';
  const formBlock = cssSource.match(/\.form\s*\{[^}]+\}/)?.[0] ?? '';
  const formAntdBlock = cssSource.match(/\.form:global\(\.ant-form\.gitsop\)\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(contentAreaBlock, /gap:\s*0;/);
  assert.match(headerAreaBlock, /margin-top:\s*24px;/);
  assert.match(headerAreaBlock, /gap:\s*var\(--ant-margin-sm,\s*12px\);/);
  assert.match(formBlock, /padding-top:\s*var\(--ant-margin-xl,\s*32px\);/);
  assert.match(formAntdBlock, /padding-top:\s*var\(--ant-margin-xl,\s*32px\);/);
});

test('project edit screen keeps the title margin reset for Ant Typography heading defaults', () => {
  const titleBlock = cssSource.match(/\.title\s*\{[^}]+\}/)?.[0] ?? '';
  const titleAntdBlock = cssSource.match(/\.title:global\(\.ant-typography\.gitsop\)\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(titleBlock, /margin:\s*0;/);
  assert.match(titleAntdBlock, /margin:\s*0;/);
  assert.doesNotMatch(titleBlock, /color:\s*var\(--ant-color-text-tertiary,\s*#8c98aa\);/);
  assert.doesNotMatch(titleAntdBlock, /color:\s*var\(--ant-color-text-tertiary,\s*#8c98aa\);/);
});

test('project edit screen starts the right project-members column from the top without extra offset', () => {
  const rightColumnBlocks = Array.from(
    cssSource.matchAll(/(?:^|\n)\.rightColumn\s*\{[^}]+\}/g),
    (match) => match[0],
  );

  assert.ok(rightColumnBlocks.length > 0, 'rightColumn block should exist');

  for (const block of rightColumnBlocks) {
    assert.doesNotMatch(block, /padding-top:/);
  }
});

test('project edit screen renders a divider at the top of the left column', () => {
  assert.match(
    screenSource,
    /<div className=\{styles\.leftColumn\}>[\s\S]*?<Divider className=\{styles\.leftColumnTopDivider\} \/>/,
  );

  const leftColumnTopDividerBlock = cssSource.match(/\.leftColumnTopDivider\s*\{[^}]+\}/)?.[0] ?? '';
  assert.match(leftColumnTopDividerBlock, /margin:\s*0\s+0\s+var\(--ant-margin-xl,\s*32px\)\s+0(?:\s*!important)?;/);
});

test('project edit screen delegates the member panel layout to the shared project members panel', () => {
  assert.match(
    screenSource,
    /import ProjectMembersPanel from '@\/components\/projects\/project-members-panel';/,
  );
  assert.doesNotMatch(
    screenSource,
    /import MemberPickerField,/,
  );
  assert.match(
    screenSource,
    /<ProjectMembersPanel[\s\S]*title=\{t\('projectMembersLabel'\)\}/,
  );
  assert.match(
    screenSource,
    /<ProjectMembersPanel[\s\S]*searchLabel=\{<FieldLabel label=\{t\('projectMembersSearchLabel'\)\} \/>\}/,
  );
  assert.match(
    screenSource,
    /<ProjectMembersPanel[\s\S]*selectedMembersLoading=\{data\.isSelectedMembersLoading === true\}/,
  );
  assert.match(
    screenSource,
    /<ProjectMembersPanel[\s\S]*emptyContent=\{<Empty image=\{\(<RepositoryEmptyStateImage \/>\)\} description=\{t\('projectMembersEmpty'\)\} \/>\}/,
  );
});
