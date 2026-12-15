import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const layoutSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.tsx',
  ),
  'utf8',
);

const layoutCssSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.module.css',
  ),
  'utf8',
);

const contentsHeaderSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/_components/ContentsHeader.tsx',
  ),
  'utf8',
);

const contentsHeaderCssSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/_components/ContentsHeader.module.css',
  ),
  'utf8',
);

const repositoryRefSelectSource = readFileSync(
  join(
    process.cwd(),
    'src/components/repository/repository-ref-select/index.tsx',
  ),
  'utf8',
);
const filesContentLayoutSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/layout.tsx',
  ),
  'utf8',
);
const commitBarCssSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/_components/CommitBar.module.css',
  ),
  'utf8',
);
const commitBarSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/_components/CommitBar.tsx',
  ),
  'utf8',
);

const repoFilesPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/page.tsx',
  ),
  'utf8',
);

const blobDetailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/blob/[...filePath]/page.tsx',
  ),
  'utf8',
);

const securitiesScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/securities/securities-screen/securities-screen.tsx',
  ),
  'utf8',
);

const securityExecutionScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/securities/security-execution-screen/security-execution-screen.tsx',
  ),
  'utf8',
);

const securityExecutionScreenCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/securities/security-execution-screen/security-execution-screen.module.css',
  ),
  'utf8',
);

test('keeps the repository shell on the shared 1604 width by default and switches to flexible for MR changes and commit detail', () => {
  assert.match(
    layoutSource,
    /const shouldUseFlexibleWidth = isMergeRequestDetailChangesTabRoute \|\| isCommitDetailRoute;/,
  );
  assert.match(
    layoutSource,
    /const pageWidthClassName = shouldUseFlexibleWidth \? 'content-flexible' : 'content-1604-fixed';/,
  );
  assert.match(
    layoutSource,
    /<div className=\{`\$\{styles\.pageContainer\} \$\{pageWidthClassName\}`\}>/,
  );
  assert.match(layoutSource, /normalizeMrDetailTab\(searchParams\.get\(MR_DETAIL_TAB_QUERY_KEY\)\)/);
  assert.match(layoutSource, /const isMergeRequestDetailChangesTabRoute = isMergeRequestDetailRoute && activeMrDetailTab === 'changes';/);
  assert.match(layoutSource, /const isCommitDetailRoute = .*commits/);
  assert.doesNotMatch(layoutSource, /content-1064-fixed/);
});

test('removes horizontal shell padding from the repository layout', () => {
  assert.match(layoutCssSource, /\.pageContainer\s*\{[\s\S]*padding-top:\s*32px;/);
  assert.match(layoutCssSource, /\.contentArea\s*\{[\s\S]*padding-top:\s*18px;/);
  assert.match(layoutCssSource, /\.commitDetailContentShell\s*\{[\s\S]*padding-top:\s*18px;/);
  assert.doesNotMatch(layoutCssSource, /background:\s*var\(--color-bg-page\);/);
  assert.doesNotMatch(layoutCssSource, /padding-left:\s*20px;/);
  assert.doesNotMatch(layoutCssSource, /padding-right:\s*20px;/);
});

test('uses browser-level scrolling for repository content areas', () => {
  const pageShellBlock = layoutCssSource.match(/\.pageShell\s*\{[^}]+\}/)?.[0] ?? '';
  const pageContainerBlock = layoutCssSource.match(/\.pageContainer\s*\{[^}]+\}/)?.[0] ?? '';
  const tabAndBodyBlock = layoutCssSource.match(/\.tabAndBody\s*\{[^}]+\}/)?.[0] ?? '';
  const bodyFilesBlock = layoutCssSource.match(/\.bodyFiles\s*\{[^}]+\}/)?.[0] ?? '';
  const contentAreaBlock = layoutCssSource.match(/\.contentArea\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(pageShellBlock, /height:\s*100%/);
  assert.doesNotMatch(pageContainerBlock, /height:\s*100%/);
  assert.doesNotMatch(tabAndBodyBlock, /overflow:\s*hidden/);
  assert.doesNotMatch(tabAndBodyBlock, /flex:\s*1/);
  assert.doesNotMatch(bodyFilesBlock, /overflow:\s*hidden/);
  assert.doesNotMatch(bodyFilesBlock, /flex:\s*1/);
  assert.match(contentAreaBlock, /overflow:\s*visible/);
  assert.doesNotMatch(contentAreaBlock, /overflow:\s*auto/);
});

test('uses token-driven tree header styling and AppIcon for the files sidebar toggle', () => {
  assert.match(layoutSource, /import type \{ CSSProperties \} from 'react';/);
  assert.match(
    layoutSource,
    /import\s+\{[\s\S]*\bAppIcon\b[\s\S]*\}\s+from '@\/components\/common\/icons';/,
  );
  assert.match(layoutSource, /import lightFigmaTokens from '@\/lib\/theme\/figmaTokens\.json';/);
  assert.match(layoutSource, /import darkFigmaTokens from '@\/lib\/theme\/figmaTokens\.dark\.json';/);
  assert.match(layoutSource, /import \{ useThemeOverride \} from '@\/lib\/providers\/theme-override-provider';/);
  assert.match(layoutSource, /type RepoLayoutStyleVars = CSSProperties & Record</);
  assert.match(layoutSource, /'--repo-tree-header-button-color'/);
  assert.match(layoutSource, /'--repo-tree-header-button-size'/);
  assert.match(layoutSource, /'--repo-tree-header-title-font-size'/);
  assert.match(layoutSource, /const \{ resolvedThemeMode \} = useThemeOverride\(\);/);
  assert.match(
    layoutSource,
    /const buttonComponentTokens(?:: ButtonComponentTokens)? = resolvedThemeMode === 'dark'/,
  );
  assert.match(layoutSource, /defaultBg \?\? token\.colorBgContainer/);
  assert.match(layoutSource, /const treeHeaderButtonSize = 36;/);
  assert.match(layoutSource, /const treeSidebarStyleVars = useMemo<RepoLayoutStyleVars>\(\(\) => \(\{/);
  assert.match(layoutSource, /'--repo-tree-header-button-radius': `\$\{treeHeaderButtonSize \/ 2\}px`/);
  assert.match(layoutSource, /<div className=\{styles\.treeSidebar\} style=\{treeSidebarStyleVars\}>/);
  assert.match(layoutSource, /<AppIcon\s+name='ShiIconPanelLeft'/);
  assert.doesNotMatch(layoutSource, /MenuFoldOutlined/);

  const treeHeaderBlock = layoutCssSource.match(/\.treeHeader\s*\{[^}]+\}/)?.[0] ?? '';
  const treeHeaderButtonBlock = layoutCssSource.match(/\.treeHeaderBtn\s*\{[^}]+\}/)?.[0] ?? '';
  const treeHeaderTitleBlock = layoutCssSource.match(/\.treeHeaderTitle\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(treeHeaderBlock, /justify-content:\s*space-between;/);
  assert.match(treeHeaderButtonBlock, /width:\s*var\(--repo-tree-header-button-size\);/);
  assert.match(treeHeaderButtonBlock, /border-radius:\s*var\(--repo-tree-header-button-radius\);/);
  assert.match(treeHeaderButtonBlock, /color:\s*var\(--repo-tree-header-button-color\);/);
  assert.match(treeHeaderButtonBlock, /background:\s*var\(--repo-tree-header-button-bg\);/);
  assert.match(layoutCssSource, /\.treeHeaderIcon\s*\{[\s\S]*color:\s*currentColor;/);
  assert.match(treeHeaderTitleBlock, /font-size:\s*var\(--repo-tree-header-title-font-size\) !important;/);
});

test('renders the repository header with the shared git icon component', () => {
  assert.match(layoutSource, /import ShiIcon_Git from '@\/components\/common\/shi-icon\/git';/);
  assert.match(layoutSource, /<ShiIcon_Git\s+variant='repository'/);
  assert.doesNotMatch(layoutSource, /<ShiIconGitRepository/);
  assert.doesNotMatch(layoutCssSource, /\.repoIcon\s*\{/);
});

test('uses single-row header actions on browse pages and keeps title row only for blob detail', () => {
  assert.match(contentsHeaderSource, /const \{\s*isBlobPage\s*\} = useFilePathContext\(\);/);
  assert.match(contentsHeaderSource, /<div className=\{styles\.contentsRow1Main\}>/);
  assert.match(contentsHeaderSource, /<div className=\{styles\.contentsRow1Right\}>/);
  assert.match(contentsHeaderSource, /\{pathSegments\.length > 0 && \(\s*<div className=\{styles\.contentsRow2\}>/s);
  assert.match(contentsHeaderSource, /isBlobPage \? \(\s*isGitlabCiConfigBlobTitle \? \(\s*<Image[^>]+\/>\s*\) : \(\s*<ShiIconFileList/s);
  assert.match(contentsHeaderSource, /:\s*\(\s*<FolderOpenOutlined/s);
  assert.match(contentsHeaderSource, /<span>\{tCommon\('add'\)\}<\/span>/);
  assert.match(contentsHeaderSource, /<span>\{tRepo\('ui\.cloneLabel'\)\}<\/span>/);
  assert.match(contentsHeaderSource, /!isBlobPage && \(/);
  assert.match(contentsHeaderCssSource, /\.contentsRow1Main\s*\{/);
  assert.match(contentsHeaderCssSource, /\.contentsRow1Right\s*\{/);
  assert.match(contentsHeaderCssSource, /\.breadcrumbGroup\s*\{[\s\S]*flex:\s*1;/);
});

test('shows add and clone actions only at the repository root', () => {
  assert.match(contentsHeaderSource, /const showRootActions = pathSegments\.length === 0;/);
  assert.match(contentsHeaderSource, /\{showRootActions && \(\s*<Dropdown[\s\S]*?<span>\{tCommon\('add'\)\}<\/span>/s);
  assert.match(contentsHeaderSource, /\{showRootActions && \(\s*<Dropdown[\s\S]*?<span>\{tRepo\('ui\.cloneLabel'\)\}<\/span>/s);
});

test('renders the breadcrumb copy button as a small round icon button', () => {
  const breadcrumbCopyBtnBlock = contentsHeaderCssSource.match(/\.breadcrumbCopyBtn\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(contentsHeaderSource, /className=\{styles\.breadcrumbCopyBtn\}/);
  assert.match(breadcrumbCopyBtnBlock, /width:\s*24px;/);
  assert.match(breadcrumbCopyBtnBlock, /height:\s*24px;/);
  assert.match(breadcrumbCopyBtnBlock, /border-radius:\s*999px;/);
});

test('renders the collapsed files toggle as a single button in the contents header', () => {
  assert.match(contentsHeaderSource, /{isTreeCollapsed && \(/);
  assert.match(contentsHeaderSource, /<button[\s\S]*className=\{styles\.menuTreeBtn\}[\s\S]*onClick=\{toggleTreeCollapse\}/);
  assert.match(contentsHeaderSource, /<span className=\{styles\.menuTreeLabel\}>\{tRepo\('ui\.filesLabel'\)\}<\/span>/);
  assert.match(contentsHeaderSource, /<AppIcon[\s\S]*name='ShiIconPanelLeft'/);
  assert.doesNotMatch(contentsHeaderSource, /<ShiIconMenuTree/);
  assert.doesNotMatch(contentsHeaderSource, /className=\{styles\.menuTreeGroup\}/);
  assert.doesNotMatch(contentsHeaderSource, /className=\{styles\.menuTreeTitle\}/);

  const menuTreeBtnBlock = contentsHeaderCssSource.match(/\.menuTreeBtn\s*\{[^}]+\}/)?.[0] ?? '';
  const menuTreeLabelBlock = contentsHeaderCssSource.match(/\.menuTreeLabel\s*\{[^}]+\}/)?.[0] ?? '';
  const collapsedRefSelectBlock = contentsHeaderCssSource.match(/\.collapsedRefSelect\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(menuTreeBtnBlock, /display:\s*inline-flex;/);
  assert.match(menuTreeBtnBlock, /width:\s*auto;/);
  assert.match(menuTreeBtnBlock, /height:\s*36px;/);
  assert.match(menuTreeBtnBlock, /background:\s*var\(--ant-color-fill-secondary\);/);
  assert.match(menuTreeBtnBlock, /gap:\s*6px;/);
  assert.match(menuTreeLabelBlock, /font-size:\s*14px;/);
  assert.match(menuTreeLabelBlock, /line-height:\s*22px;/);
  assert.match(menuTreeLabelBlock, /font-weight:\s*600;/);
  assert.match(contentsHeaderSource, /fontSize:\s*16/);
  assert.match(contentsHeaderSource, /className=\{isTreeCollapsed \? styles\.collapsedRefSelect : undefined\}/);
  assert.match(repositoryRefSelectSource, /className\?: string;/);
  assert.match(repositoryRefSelectSource, /className=\{className \? `\$\{styles\.select\} \$\{className\}` : styles\.select\}/);
  assert.match(collapsedRefSelectBlock, /max-width:\s*140px;/);
});

test('uses file latest commit query for blob detail header without branch fallback', () => {
  assert.match(filesContentLayoutSource, /const shouldUseBlobLatestCommit = isBlobPage && Boolean\(currentPath\);/);
  assert.match(filesContentLayoutSource, /getRepositoryEntryLatestCommit\(\{\s*projectId,\s*branchName: currentBranch,\s*sha: currentSha,\s*path: currentPath,\s*type: 'blob',\s*}\)/s);
  assert.match(filesContentLayoutSource, /const latestCommit = shouldUseBlobLatestCommit \? blobLatestCommit : branchLatestCommit;/);
});

test('hides pipeline and tag badges on blob detail header', () => {
  assert.match(filesContentLayoutSource, /enabled: projectId > 0 && !isBlobPage,/);
  assert.match(filesContentLayoutSource, /pipelineStatus=\{isBlobPage \? undefined : latestPipelineStatus\}/);
  assert.match(filesContentLayoutSource, /tagName=\{isBlobPage \? undefined : matchedTagName\}/);
});

test('styles the commit hash control as a compact neutral segmented surface', () => {
  const commitButtonComplexBlock = commitBarCssSource.match(/\.commitButtonComplex\s*\{[^}]+\}/)?.[0] ?? '';
  const commitHashBlock = commitBarCssSource.match(/\.commitHash\s*\{[^}]+\}/)?.[0] ?? '';
  const commitCopyBtnBlock = commitBarCssSource.match(/\.commitCopyBtn\s*\{[^}]+\}/)?.[0] ?? '';
  const commitHistoryBtnBlock = commitBarCssSource.match(/\.commitHistoryBtn\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(commitButtonComplexBlock, /height:\s*26px;/);
  assert.match(commitButtonComplexBlock, /background:\s*var\(--color-bg-container\);/);
  assert.match(commitButtonComplexBlock, /border:\s*1px solid var\(--color-border\);/);
  assert.match(commitButtonComplexBlock, /border-radius:\s*var\(--border-radius-sm\);/);

  assert.match(commitHashBlock, /padding:\s*0 6px 0 8px;/);
  assert.match(commitHashBlock, /background:\s*var\(--color-bg-hover\);/);
  assert.match(commitHashBlock, /font-size:\s*12px;/);

  assert.match(commitCopyBtnBlock, /background:\s*var\(--color-bg-container\);/);
  assert.match(commitCopyBtnBlock, /border-left:\s*1px solid var\(--color-border\);/);
  assert.match(commitCopyBtnBlock, /color:\s*var\(--ant-shi-color-neutral-15\);/);
  assert.match(commitHistoryBtnBlock, /background:\s*var\(--color-bg-container\);/);
  assert.match(commitHistoryBtnBlock, /border-left:\s*1px solid var\(--color-border\);/);
  assert.match(commitHistoryBtnBlock, /color:\s*var\(--ant-shi-color-neutral-15\);/);
});

test('renders the files commit bar author avatar at 36px', () => {
  assert.match(commitBarSource, /<ProfileAvatar[\s\S]*size=\{36\}/);
});

test('opens commit detail from files commit bar with commit id fallback and branch context', () => {
  assert.match(commitBarSource, /const commitId = latestCommit\.id \|\| latestCommit\.short_id;/);
  assert.match(commitBarSource, /if \(!commitId\) \{[\s\S]*message\.warning\('Commit ID가 없습니다\.'\);[\s\S]*return;/);
  assert.match(commitBarSource, /const queryParams = new URLSearchParams\(\);/);
  assert.match(commitBarSource, /if \(currentBranch\) \{[\s\S]*queryParams\.set\('branch', currentBranch\);[\s\S]*\}/);
  assert.match(commitBarSource, /router\.push\(`\$\{basePath\}\/commits\/\$\{encodeURIComponent\(commitId\)\}\$\{query\}`\);/);
});

test('passes repository revision and image fetch context into markdown viewers on repository file pages', () => {
  assert.match(repoFilesPageSource, /currentTag,\s*buildQuery,\s*\} = useFilePathContext\(\);/s);
  assert.match(repoFilesPageSource, /currentTag:\s*currentTag \?\? undefined,/);
  assert.match(repoFilesPageSource, /currentSha:\s*currentSha \?\? undefined,/);
  assert.match(repoFilesPageSource, /imageContext=\{\{\s*projectId\s*\}\}/);

  assert.match(blobDetailPageSource, /currentTag:\s*refState\.tagName \?\? undefined,/);
  assert.match(blobDetailPageSource, /currentSha:\s*currentSha \?\? undefined,/);
  assert.match(blobDetailPageSource, /imageContext=\{\{\s*projectId\s*\}\}/);
});

test('uses infinite query and sentinel-based auto loading on the repository files page', () => {
  assert.match(repoFilesPageSource, /import \{ useEffect, useMemo, useRef \} from 'react';/);
  assert.match(repoFilesPageSource, /import \{ useInfiniteQuery, useQueries, useQuery \} from '@tanstack\/react-query';/);
  assert.match(repoFilesPageSource, /const sentinelRef = useRef<HTMLDivElement \| null>\(null\);/);
  assert.match(repoFilesPageSource, /const loadMoreLockRef = useRef\(false\);/);
  assert.match(repoFilesPageSource, /useInfiniteQuery\(\{/);
  assert.match(repoFilesPageSource, /getNextPageParam:\s*\(lastPage\)\s*=>\s*lastPage\.nextPage/);
  assert.match(repoFilesPageSource, /const observer = new IntersectionObserver\(/);
  assert.match(repoFilesPageSource, /\{\s*rootMargin:\s*'240px 0px'\s*\}/);
  assert.match(repoFilesPageSource, /ref=\{sentinelRef\} className=\{styles\.loadMoreSentinel\} aria-hidden/);
  assert.match(repoFilesPageSource, /isFetchNextPageError/);
  assert.match(repoFilesPageSource, /fetchNextPage\(\)/);
});

test('copies the demo repository URL without starting a remote clone', () => {
  assert.match(contentsHeaderSource, /copyToClipboard\(cloneUrl\)/);
  assert.doesNotMatch(contentsHeaderSource, /vscode:\/\/|getCloneToken|buildCloneUrlWithCredentials/);
});

test('avoids nested fixed-width wrappers inside repository securities screens', () => {
  assert.doesNotMatch(securitiesScreenSource, /content-1604-fixed/);
  assert.doesNotMatch(securityExecutionScreenSource, /content-1604-fixed/);
});

test('replaces hard-coded security execution colors with theme tokens', () => {
  assert.doesNotMatch(securityExecutionScreenSource, /#[0-9A-Fa-f]{3,8}/);
  assert.doesNotMatch(securityExecutionScreenCssSource, /#[0-9A-Fa-f]{3,8}/);
});
