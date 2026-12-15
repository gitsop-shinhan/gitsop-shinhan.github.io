import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-detail-screen/index.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-detail-screen/project-detail-screen.module.css',
  ),
  'utf8',
);

const storySource = readFileSync(
  join(
    process.cwd(),
    'src/stories/projects/ProjectDetailScreen.stories.tsx',
  ),
  'utf8',
);

test('project detail screen keeps ant components unstyled and removes member role chrome', () => {
  assert.doesNotMatch(tsx, /from ['"]@\/components\/common\/back-button['"]/);
  assert.doesNotMatch(tsx, /from ['"]@\/components\/common\/sol-breadcrumb['"]/);
  assert.match(tsx, /ShiTagIdLabel/);
  assert.match(tsx, /Breadcrumb/);
  assert.match(tsx, /actions\.onBack/);
  assert.match(tsx, /data\.pmsIdValue/);
  assert.doesNotMatch(tsx, /styles\.memberRole/);
  assert.doesNotMatch(tsx, /member\.roleLabel/);
  assert.doesNotMatch(css, /:global\(\.ant-/);
});

test('project detail stories include a dark theme verification surface', () => {
  assert.match(storySource, /HappyPathDark/);
  assert.match(storySource, /themeMode=\{themeMode\}/);
});

test('project detail title row keeps the back button, title, and PMS tag together with aligned meta spacing', () => {
  assert.match(
    tsx,
    /<div className=\{styles\.titleRow\}>[\s\S]*<div className=\{styles\.backButtonWrap\}>[\s\S]*<Title level=\{2\} className=\{styles\.title\}>[\s\S]*<ShiTagIdLabel[\s\S]*className=\{styles\.pmsIdTag\}/,
  );
  assert.match(css, /\.titleGroup\s*\{[\s\S]*gap:\s*4px;[\s\S]*\}/);
  assert.match(css, /\.title\s*\{[\s\S]*margin:\s*0\s*!important;[\s\S]*\}/);
  assert.match(css, /\.metaRow\s*\{[\s\S]*align-items:\s*center;[\s\S]*\}/);
  assert.doesNotMatch(css, /\.metaRow\s*\{[\s\S]*padding-left:/);
  assert.doesNotMatch(css, /\.pmsIdTag\s*\{[\s\S]*transform:/);
});

test('project detail info section renders as a table with the description aligned as a final row', () => {
  assert.match(
    tsx,
    /<table className=\{styles\.infoTable\}>[\s\S]*<tbody>[\s\S]*\{data\.infoItems\.map\(\(item\) => \([\s\S]*<tr key=\{item\.label\} className=\{styles\.infoRow\}>/,
  );
  assert.match(
    tsx,
    /<th scope='row' className=\{styles\.infoLabelCell\}>[\s\S]*<Text strong className=\{styles\.infoLabel\}>/,
  );
  assert.match(
    tsx,
    /<tr className=\{styles\.infoRow\}>[\s\S]*\{t\('projectDescriptionLabel'\)\}[\s\S]*\{data\.description\?\.trim\(\) \|\| t\('emptyDescription'\)\}/,
  );
  assert.doesNotMatch(tsx, /className=\{styles\.descriptionWrap\}/);
  assert.doesNotMatch(css, /\.descriptionWrap\s*\{/);
});

test('project detail screen wires PMS ID tag clicks to the copy action', () => {
  assert.match(
    tsx,
    /<ShiTagIdLabel[\s\S]*value=\{data\.pmsIdValue\}[\s\S]*ariaLabel=\{t\('copyPmsIdButton', \{ id: data\.pmsIdValue \}\)\}[\s\S]*onClick=\{\(\) => \{[\s\S]*void actions\.onCopyPmsId\(\);[\s\S]*\}\}/,
  );
});

test('project detail screen forwards member avatar sources to profile avatars', () => {
  assert.match(
    tsx,
    /<ProfileAvatar\s+name=\{member\.name \|\| member\.userId\}\s+avatarSrc=\{member\.avatarSrc\}\s+size=\{36\}\s*\/>/,
  );
});

test('project detail member role select uses shared open and closed arrow icons with button token color', () => {
  assert.match(
    tsx,
    /import\s+\{\s*DownOutlined,\s*UpOutlined\s*\}\s+from\s+'@\/components\/common\/icons';/,
  );
  assert.match(tsx, /useThemeOverride/);
  assert.match(tsx, /theme\.useToken\(\)/);
  assert.match(tsx, /buttonComponentTokens\.defaultColor \?\? token\.colorText/);
  assert.match(tsx, /onOpenChange=\{setIsMemberRoleDropdownOpen\}/);
  assert.match(
    tsx,
    /isMemberRoleDropdownOpen[\s\S]*<UpOutlined style=\{\{ fontSize: 16, color: memberRoleSelectIconColor \}\} \/>[\s\S]*<DownOutlined style=\{\{ fontSize: 16, color: memberRoleSelectIconColor \}\} \/>/,
  );
});

test('project detail member search follows the Git repository search pattern with a magnifier button', () => {
  assert.match(
    tsx,
    /<Input\.Search[\s\S]*allowClear[\s\S]*className=\{styles\.searchInput\}[\s\S]*enterButton=\{\([\s\S]*icon=\{<SearchOutlined \/>\}/,
  );
  assert.doesNotMatch(tsx, /<Input\s+[\s\S]*prefix=\{<SearchOutlined \/>\}/);
});
