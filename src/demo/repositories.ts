import { storiesFor, storyCommits, storyDiff } from './review-stories.ts';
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

// Keep stable IDs for links from activity and reviews.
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
  [110, 3, 'gitsop-data', 'GitSOP reporting and analytics', 38, 5, 9],
  [114, 0, 'sol-mobile-admin-frontend', 'Mobile operations console', 2, 3, 2],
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
    envGrpNm: currentUser.gitType, branchCnt: branchCnt + 1, mrCount: mrCount + 1, commitCnt: id === frontendId ? frontendCommits.length : 8, mappingYn: 'Y', cicd: servers[0],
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

type Repository = typeof repositories[number];
type Entry = typeof files[number];

// The file viewer looks up a blob by ID without sending the branch again.
// Keep a separate ID for every revision, including repeated settings.ts paths.
function indexReviewFiles(project: Repository) {
  const base = project.id === frontendId ? frontendFiles : files;
  const defaults = new Map<string, Entry>(base.map(entry => [entry.path, entry]));
  const refs = new Map<string, { changes: Map<string, Entry>; commits: typeof commits }>();
  const blobs = new Map<string, string>();
  for (const story of storiesFor(project)) {
    const changes = new Map<string, Entry>();
    const commits = storyCommits(story);
    const snapshot = { changes, commits };
    refs.set(story.branch, snapshot);
    story.changes.forEach(([path, subject, revision], index) => {
      const commitVo = commits[story.subjects?.indexOf(subject) ?? index];
      refs.set(commitVo.id, snapshot);
      refs.set(commitVo.short_id, snapshot);
      const segments = path.split('/');
      segments.forEach((name, depth) => {
        const key = segments.slice(0, depth + 1).join('/');
        const blob = key === path;
        const blobId = story.subjects
          ? commitVo.id.slice(0, 35) + index.toString(16).padStart(4, '0')
          : commitVo.id.slice(0, 39);
        const entry = {
          id: blob ? 'b' + blobId : 'tree:' + key,
          name, path: key, type: blob ? 'blob' : 'tree', mode: blob ? '100644' : '040000',
          blame: { commitVo },
        };
        if (blob) blobs.set(entry.id, revision.content);
        if (!changes.has(key)) changes.set(key, entry);
        if (!defaults.has(key)) defaults.set(key, entry);
      });
    });
  }
  return { defaults, refs, blobs };
}

const fileIndexes = new Map<number, ReturnType<typeof indexReviewFiles>>();
export function repositorySnapshot(project: Repository, query: Query = {}) {
  let index = fileIndexes.get(project.id);
  if (!index) {
    index = indexReviewFiles(project);
    fileIndexes.set(project.id, index);
  }
  const ref = query.sha || query.ref || query.branchName || query.refName || query.ref_name;
  const snapshot = index.refs.get(String(ref));
  const entries = snapshot ? new Map([...index.defaults, ...snapshot.changes]) : index.defaults;
  return { entries, blobs: index.blobs, commits: snapshot?.commits };
}

// Release candidates by branch, newest first. Revision 0 is the branch tip.
// Small settings fixes only need a preview of the final change.
const previewRevisions: Partial<Record<string, number[]>> = {
  'feature/widgets': [0, 3, 5],
  'feature/search': [0, 2, 3],
  'fix/approval-badges': [0, 2],
  'refactor/button-states': [0, 1, 3],
  'feature/inbox-filters': [2, 3],
  'feature/modal': [0, 2, 3],
  'feature/review-workspace': [0, 1, 3, 6, 7, 8],
  'feature/delivery-ledger': [1, 3, 4, 7, 10],
  'feature/access-review': [0, 2, 3, 4, 7, 8, 9],
  'feature/directory-sync': [0, 1, 4, 6, 7],
  'feature/engineering-metrics': [0, 1, 2, 5, 6, 9, 11],
  'feature/rollout-console': [0, 3, 4, 8],
  'feature/campaign-dispatch': [1, 2, 5, 6, 7, 9],
  'feature/transfer-journey': [0, 2, 4, 5, 8, 9],
  'feature/settlement-tracking': [0, 1, 4, 5, 6, 9, 10],
  'feature/partner-events': [0, 3, 5, 6, 10],
  'feature/spending-insights': [0, 1, 3, 4, 5, 8, 10, 11],
  'feature/component-catalog': [0, 1, 2, 5, 7, 8],
  'feature/incident-desk': [1, 2, 4, 7, 8],
  'feature/message-routing': [0, 2, 3, 6, 7, 10],
  'feature/account-overview': [0, 1, 3, 4, 5, 8, 9],
  'feature/wallet-timeline': [0, 2, 5, 6, 9],
  'feature/payment-history': [0, 1, 4, 5, 7, 8],
  'feature/service-health': [0, 1, 3, 4, 7, 8, 9, 12],
};

const groupMembers = new Map(subgroups.map(group => [group.id, [...members]]));

export function repositoryMembers(groupId: string) {
  return groupMembers.get(groupId) ?? members;
}

export function editRepositoryMembers(groupId: string, method: string, body: unknown) {
  const ids = new Set((body as { userIds: string }).userIds.split(','));
  const next = method === 'delete'
    ? repositoryMembers(groupId).filter(user => !ids.has(user.userId))
    : members.filter(user => ids.has(user.userId));
  groupMembers.set(groupId, next);
}

export function editRepositorySettings(projectId: string, body: unknown) {
  const repo = repositories.find(item => item.projectId === projectId);
  if (!repo || !body || typeof body !== 'object') throw new Error('Invalid repository settings');
  Object.assign(repo, { pluginsInfo: structuredClone(body), updateUser: currentUser, updateDttm: date() });
}

export function repositoryData(path: string, query: Query) {
  const [, , resource, key, section, kind, ref, action] = path.split('/');
  const project = repositories.find(item => item.id === Number(key)) ?? repositories[0];
  const isFrontend = project.id === frontendId;
  const history = isFrontend ? frontendCommits : commits;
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
  if (section === 'users') return { users: repositoryMembers(project.groupId) };
  if (kind === 'branches') {
    const base = isFrontend ? frontendBranches : branches;
    const reviews = storiesFor(project).filter(story => story.state === 'O');
    const reviewBranches = reviews.map(story => ({
      name: story.branch, commit: storyCommits(story)[0], def: false, protect: false, can_push: true, merged: false,
    }));
    const refs = [...base.slice(0, 2), ...reviewBranches,
      ...base.slice(2).filter(branch => !reviewBranches.some(item => item.name === branch.name))];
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
    const releases = isFrontend ? ['v1.0.0'] : ['v2.0.0', 'v1.2.0', 'v1.1.0', 'v1.0.0'];
    const tags = releases.map((name, i) => {
      const commit = history[i * 2];
      return { name, commit, target: commit.id, message: commit.title, protect: !i };
    });
    const previews = storiesFor(project).flatMap((story, index) => {
      if (!story.pipeline || story.state === 'C') return [];
      const revisions = previewRevisions[story.branch] ?? [0];
      return storyCommits(story).filter((_, revision) => revisions.includes(revision)).map((commit, i, tagged) => {
        const version = tagged.length - i;
        const name = `v${isFrontend ? 1 : 2}.${index + 1}.0-rc.${version}`;
        return { name, commit, target: commit.id, message: commit.title, protect: false };
      });
    });
    return { tags: [...tags, ...previews] };
  }
  const headerMap = { 'x-page': '1', 'x-total-pages': '1', 'x-next-page': '' };
  if (kind === 'commits') {
    if (ref) {
      for (const story of storiesFor(project)) {
        const related = storyCommits(story);
        const index = related.findIndex(commit => commit.id.startsWith(ref));
        if (index < 0) continue;
        if (action !== 'diff') return { commits: related[index], headerMap };
        const changes = story.subjects
          ? story.changes.filter(([, subject]) => subject === related[index].title)
          : [story.changes[index]];
        return { diffList: changes.map(storyDiff), headerMap };
      }
    }
    if (action === 'diff') return { diffList: isFrontend ? frontendDiff(ref) : diffList, headerMap };
    if (ref) return { commits: history.find(commit => commit.id.startsWith(ref)) ?? history[0], headerMap };
    const snapshot = repositorySnapshot(project, query);
    const latest = snapshot.entries.get(String(query.path))?.blame.commitVo;
    if (latest) return { commits: [latest], headerMap };
    const list = snapshot.commits ?? history;
    const start = query.sha ? list.findIndex(commit => commit.id.startsWith(String(query.sha))) : 0;
    return { commits: start > 0 ? list.slice(start) : list, headerMap };
  }
  if (kind === 'tree') {
    const entries = [...repositorySnapshot(project, query).entries.values()];
    const prefix = query.path ? query.path + '/' : '';
    const children = entries.filter(file => file.path.startsWith(prefix)
      && (String(query.recursive) === 'true' || !file.path.slice(prefix.length).includes('/')))
      .sort((a, b) => Number(a.type === 'blob') - Number(b.type === 'blob'));
    return { files: children, headerMap };
  }
  if (kind === 'blobs' || kind === 'files') {
    const { entries, blobs } = repositorySnapshot(project, query);
    if (kind === 'blobs' && blobs.has(ref)) return { file: blobs.get(ref) };
    const name = kind === 'files' ? decodeURIComponent(ref).replace(/%2F/gi, '/') : [...entries.values()].find(file => file.id === ref)?.path;
    const entry = entries.get(name ?? '');
    const fileCommit = entry?.blame.commitVo ?? history[0];
    const content = blobs.get(entry?.id ?? '') ?? (isFrontend ? frontendContents[name ?? ''] ?? '' : name === 'README.md'
      ? '# ' + project.name + '\n\n' + project.description + '\n\n## Getting started\n\n```sh\nnpm install\nnpm run dev\n```'
      : name === 'package.json'
        ? JSON.stringify({ name: project.name, version: '2.0.0' }, null, 2)
        : contents[name ?? ''] ?? '');
    if (action === 'blame') return { file: [{ commit: fileCommit, lines: content.split('\n') }] };
    return kind === 'blobs' ? { file: content } : content;
  }
}
