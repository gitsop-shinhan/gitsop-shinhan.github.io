import { date, page, type Query } from './common.ts';
import {
  frontendBranches, frontendCommits, frontendContents, frontendDiff, frontendFiles, frontendId,
} from './frontend-repository.ts';
import { currentUser, members } from './team.ts';

export const creationRequests = ['mobile-widget', 'ui-icons', 'search-api'].map((name, i) => ({
  id: i + 1, name, groupName: 'platform', subgroupName: 'web', subGroupName: 'web', subGroupId: '11',
  language: 'TypeScript', languageVersion: '5', framework: 'React', buildTool: 'npm',
  prjCrtTitle: 'Create the ' + name + ' repository', prjCrtDesc: 'A repository for the new module.',
  prjRequestId: members[i].userId, prjRequesterNm: members[i].name, prjRequestDttm: date(i),
  prjCrtStatus: 'R', prjCrtApproveStatus: 'R', envGrpNm: currentUser.gitType,
}));

export const groups = ['platform', 'mobile', 'analytics'].map((name, i) => ({
  id: String(i + 1), name, created_at: date(120 + i),
}));

const subgroups = ['web', 'services', 'app', 'insights'].map((name, i) => ({
  id: String(11 + i), parent_id: Number(groups[Math.max(0, i - 1)].id), name, created_at: date(85 + i),
}));

export const servers = ['GitLab Runner', 'Jenkins'].map((cicdToolNm, i) => ({
  cicdId: String(i + 1), cicdNm: cicdToolNm + ' development environment', cicdToolNm,
  cicdTool: i ? 'jenkins' : 'gitlabrunner', host: 'demo.invalid', adminId: currentUser.userId,
}));

// Keep stable IDs for links from activity, reviews and deployments.
// Namespace metadata is only needed to resolve existing detail routes.
type RepositorySeed = [
  id: number, subgroupIndex: number, name: string, description: string,
  daysOld: number, branchCount: number, mrCount: number,
];

const repositorySeeds: RepositorySeed[] = [
  [frontendId, 0, 'gitsop-frontend', 'GitSOP design system and shared UI components', 34, 25, 12],
  [112, 1, 'gitsop-backend', 'GitSOP application services', 35, 35, 23],
  [111, 0, 'gitsop-admin-frontend', 'GitSOP administration console', 21, 27, 17],
  [113, 1, 'gitsop-admin-backend', 'GitSOP administration services', 23, 47, 14],
  [110, 3, 'gitsop-data', 'GitSOP reporting and analytics', 38, 2, 9],
  [114, 0, 'sol-mobile-admin-frontend', 'Mobile operations console', 2, 0, 2],
  [115, 1, 'sol-mobile-admin-backend', 'Mobile operations services', 2, 4, 5],
  [116, 2, 'sol-mobile-frontend', 'Mobile banking client', 6, 4, 19],
  [117, 1, 'sol-mobile-backend', 'Mobile banking services', 8, 11, 23],
  [118, 1, 'sh-open-api', 'Open banking API', 95, 39, 51],
  [101, 0, 'mobile-web', 'Mobile banking web client', 75, 5, 3],
  [102, 0, 'design-system', 'Shared UI component library', 76, 8, 3],
  [103, 0, 'admin-console', 'Operations console', 77, 6, 2],
  [104, 1, 'notification-api', 'Notifications and messaging service', 78, 9, 10],
  [105, 1, 'accounts-api', 'Account information service', 79, 14, 8],
  [106, 2, 'mobile-ios', 'iOS app', 80, 16, 18],
  [107, 2, 'mobile-android', 'Android app', 81, 18, 17],
  [108, 3, 'data-dashboard', 'Unified analytics dashboard', 82, 7, 6],
];

const catalog = repositorySeeds.map(([id, index, name, description, daysOld, branchCnt, mrCount], i) => {
  const subgroup = subgroups[index];
  const group = groups[subgroup.parent_id - 1];
  const groupPath = group.name + '/' + subgroup.name;
  const path = groupPath + '/' + name;
  const createdAt = date(daysOld);
  const lastActivityAt = date(0, 15 + i * 45);
  const isDesignProject = name === 'design-system' || name.startsWith('gitsop-');
  return {
    id, name, description, path: name, groupPath, permission: 'Maintainer',
    name_with_namespace: path, path_with_namespace: path, default_branch: id === frontendId ? 'dev' : 'main',
    created_at: createdAt, last_activity_at: lastActivityAt, topics: ['typescript', 'frontend'],
    http_url_to_repo: 'https://git.example.invalid/' + path + '.git',
    namespace: { ...subgroup, id: Number(subgroup.id), path: subgroup.name, full_path: groupPath, kind: 'group' },
    projectId: String(id), projectNm: name, groupId: subgroup.id, groupNm: subgroup.name,
    parentGroupId: group.id, parentGroupNm: group.name, createUserId: currentUser.userId,
    createUser: currentUser, updateUser: members[1], createDttm: createdAt, updateDttm: lastActivityAt,
    envGrpNm: currentUser.gitType, branchCnt, mrCount, commitCnt: id === frontendId ? frontendCommits.length : 8, mappingYn: 'Y', cicd: servers[0],
    pmsInfo: { pmsId: isDesignProject ? 2 : 1, pmsName: isDesignProject ? 'GitSOP Design System' : 'Mobile Banking Redesign' },
  };
});

// Existing demo scenarios reference the original repositories by index.
export const repositories = [...catalog].sort((a, b) => a.id - b.id);
export const defaultFavorites = catalog.slice(0, 4);
export const recentRepositories = [catalog[0], catalog[4], catalog[2]];

export function searchRepositories(value: string, sortBy: 'recent' | 'created' = 'recent') {
  const query = value.trim().toLowerCase();
  const matches = catalog.filter(repo => repo.name.includes(query));
  return sortBy === 'created'
    ? matches.sort((a, b) => b.created_at.localeCompare(a.created_at))
    : matches;
}

const sha = (i: number) => (0x1b24a0de + i * 0x17c3ab2).toString(16).repeat(5);
export const commits = [
  'Improve widget ordering on the home screen', 'Cache search results', 'Improve accessibility in mobile navigation', 'Consolidate shared button styles',
  'Add filters to notification history', 'Update the setup instructions', 'Build the base layout', 'Initialize the project',
].map((title, i, all) => {
  const author = members[i % members.length];
  const timestamp = date(i, 23);
  return {
    id: sha(i), short_id: sha(i).slice(0, 8), title, message: title, parent_ids: i < all.length - 1 ? [sha(i + 1)] : [],
    author_name: author.name, committer_name: author.name, author_email: author.userId + '@example.invalid',
    created_at: timestamp, authored_date: timestamp, committed_date: timestamp,
  };
});

export const branches = ['main', 'develop', 'feature/widgets', 'feature/search', 'fix/navigation']
  .map((name, i) => ({
    name, commit: commits[i], def: !i, protect: i < 2, can_push: true, merged: false,
  }));

export const diffList = [{
  old_path: 'src/index.ts', new_path: 'src/index.ts', new_file: false, renamed_file: false, deleted_file: false,
  diff: '@@ -1,2 +1,2 @@\n-export const title = "Home";\n+export const title = "Mobile Home";\n export const version = 2;\n',
}];

const contents: Record<string, string> = {
  'README.md': '',
  'src/index.ts': 'export const title = "Mobile Home";\nexport const version = 2;\n',
  'src/theme.ts': 'export const theme = { primary: "#2364ff" };\n',
  'docs/guide.md': '# Developer guide\n\nCreate a branch for each feature and request a review.',
  'package.json': '',
  '.gitignore': 'node_modules\ndist\n',
  '.gitlab-ci.yml': 'stages:\n  - test\n  - build\n',
};

export const files = ['docs', 'src', ...Object.keys(contents)].map((path, i) => ({
  id: sha(i + 10), name: path.split('/').pop(), path, type: i < 2 ? 'tree' : 'blob',
  mode: i < 2 ? '040000' : '100644', blame: { commitVo: commits[i % commits.length] },
}));

export function repositoryData(path: string, query: Query) {
  const [, , resource, key, section, kind, ref, action] = path.split('/');
  const project = repositories.find(item => item.id === Number(key)) ?? repositories[0];
  const isFrontend = project.id === frontendId;
  const history = isFrontend ? frontendCommits : commits;
  const entries = isFrontend ? frontendFiles : files;
  const search = String(query.search || query.projectNm || '').toLowerCase();
  const matches = searchRepositories(search);
  if (resource === 'groups') {
    return key ? { subgroups: subgroups.filter(item => item.parent_id === Number(key)) } : { groups };
  }
  if (resource === 'group') return { projects: repositories.filter(repo => repo.groupId === key) };
  if (resource === 'search') {
    return { subgroups: subgroups.filter(item => item.name.includes(search)), projects: matches };
  }
  if (resource === 'cicds') return key ? { cicd: servers[Number(key) - 1] } : { cicds: servers };
  if (path.startsWith('/mngt/')) {
    if (key) return { project };
    const { items, paginationInfo } = page(repositories, query);
    return { projects: items, paginationInfo, cicdTools: servers };
  }
  if (!key || key === 'name') return { projects: matches.map(repo => ({ ...repo, id: repo.projectId })) };
  if (!section) {
    const stats = { branchCnt: project.branchCnt, commitCnt: history.length };
    return { project, ...stats, status: { ...stats, gitProject: project } };
  }
  if (section === 'users') return { users: members };
  if (kind === 'branches') {
    const refs = isFrontend ? frontendBranches : branches;
    const items = Array.from({ length: project.branchCnt }, (_, i) => {
      const branch = refs[i] ?? {
        name: 'release/v2.' + (i - refs.length), commit: history[i % history.length],
        def: false, protect: true, can_push: false, merged: true,
      };
      return { ...branch, projectId: project.id };
    });
    return { branches: items };
  }
  if (kind === 'tags') {
    if (isFrontend) {
      const commit = history[0];
      return { tags: [{ name: 'v1.0.0', commit, target: commit.id, message: commit.title, protect: true }] };
    }
    return { tags: ['v2.0.0', 'v1.2.0', 'v1.1.0', 'v1.0.0'].map((name, i) => ({
      name, commit: commits[i * 2], target: sha(i * 2), message: commits[i * 2].title, protect: !i,
    })) };
  }
  const headerMap = { 'x-page': '1', 'x-total-pages': '1', 'x-next-page': '' };
  if (kind === 'commits') {
    if (action === 'diff') return { diffList: isFrontend ? frontendDiff(ref) : diffList, headerMap };
    if (ref) return { commits: history.find(commit => commit.id.startsWith(ref)) ?? history[0], headerMap };
    const latest = entries.find(entry => entry.path === query.path)?.blame.commitVo;
    return { commits: latest ? [latest] : history, headerMap };
  }
  if (kind === 'tree') {
    const prefix = query.path ? query.path + '/' : '';
    const children = entries.filter(file => file.path.startsWith(prefix)
      && (String(query.recursive) === 'true' || !file.path.slice(prefix.length).includes('/')));
    return { files: children, headerMap };
  }
  if (kind === 'blobs' || kind === 'files') {
    const name = kind === 'files' ? decodeURIComponent(ref).replace(/%2F/gi, '/') : entries.find(file => file.id === ref)?.path;
    const fileCommit = entries.find(entry => entry.path === name)?.blame.commitVo ?? history[0];
    const content = isFrontend ? frontendContents[name ?? ''] ?? '' : name === 'README.md'
      ? '# ' + project.name + '\n\n' + project.description + '\n\n## Getting started\n\n```sh\nnpm install\nnpm run dev\n```'
      : name === 'package.json'
        ? JSON.stringify({ name: project.name, version: '2.0.0' }, null, 2)
        : contents[name ?? ''] ?? '';
    if (action === 'blame') return { file: [{ commit: fileCommit, lines: content.split('\n') }] };
    return kind === 'blobs' ? { file: content } : content;
  }
}
