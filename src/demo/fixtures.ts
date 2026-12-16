import { buildData, saveScanComment } from './builds.ts';
import { date, page, type Query } from './common.ts';
import { editProjectData, projectData, projects } from './projects.ts';
import {
  creationRequests, defaultFavorites, editRepositoryMembers, editRepositorySettings,
  repositories, repositoryData, repositoryMembers, searchRepositories,
} from './repositories.ts';
import { activities, reviewActivity, ticketActivity } from './activities.ts';
import { addReviewComment, editApprovers, editReview, editReviewComment, reviewData } from './reviews.ts';
import { addTicketComment } from './ticket-comments.ts';
import { currentUser, members } from './team.ts';
import { PROJECT_ROLE_CODES, PROJECT_ROLE_LABEL_BY_CODE } from '../lib/constants/auth.ts';

function dailyStats(query: Query) {
  const start = Date.parse(String(query.from));
  const end = Math.min(Date.now(), Date.parse(String(query.to)));
  const items = [];
  for (let time = start; time <= end && items.length < 366; time += 86400000) {
    const day = new Date(time);
    const seed = day.getUTCDate() * (day.getUTCMonth() + 3);
    const active = day.getUTCDay() % 6 !== 0;
    items.push({
      periodStart: day.toISOString().slice(0, 10), gitsopId: currentUser.userId, username: currentUser.name,
      attendanceCount: Number(active), commitCount: active ? seed % 9 : 0,
      mrMergeCount: active ? seed % 3 : 0, commentCount: active ? seed % 5 : 0,
    });
  }
  return { success: true, data: { items, count: items.length, from: query.from, to: query.to } };
}

const favoriteIds = new Set(defaultFavorites.map(repo => repo.projectId));

function gitData(path: string, query: Query) {
  if (path.includes('/merge/')) return reviewData(path, query);
  if (path.includes('/pipeline/') || path.startsWith('/mngt/sec')) return buildData(path, query);
  if (/^\/(git|mngt)\//.test(path)) return repositoryData(path, query);
  if (path === '/user/activity') {
    const feed = query.mrinfoseq ? reviewActivity(Number(query.mrinfoseq))
      : query.taskId ? ticketActivity(Number(query.taskId)) : activities;
    const list = feed.filter(item => (!query.object || String(query.object).split(',').includes(item.object))
      && (!query.projectId || String(query.projectId) === item.projectId)
      && (!query.mrinfoseq || String(query.mrinfoseq) === item.mrInfoSeq)
      && (!query.taskId || String(query.taskId) === item.taskId));
    return { activityList: page(list, { ...query, perPage: query.pageSize }).items };
  }
  if (path === '/user/favorites') {
    return { data: searchRepositories('').filter(repo => favoriteIds.has(repo.projectId)).map(repo => ({
      ...repo, userId: currentUser.userId, gitPrjNm: repo.path_with_namespace,
    })) };
  }
  if (path.startsWith('/user/favorites/') && path.endsWith('/check')) return { status: favoriteIds.has(path.split('/')[3]) };
  if (path === '/board/noti/count') return { notiCount: 2 };
  if (path === '/board/noti') {
    return { notiList: members.slice(1, 3).map((sender, i) => ({
      notiId: String(i + 1), sender, receiver: currentUser, notiDttm: date(0, 15 + i * 30),
      message: sender.name + ' requested a code review.', readYn: 'N', url: '/og/Gitlab/merge-requests',
    })) };
  }
  if (path === '/dashboard') {
    const summary = [{ name: 'In Progress', value: 5 }, { name: 'Done', value: 2 }];
    return { mrRequestStatus: summary, mrStatus: summary, mrProgress: summary };
  }
  if (path.startsWith('/mgnt/user')) {
    const id = path.split('/')[3];
    const list = members.filter(user => user.userId.includes(String(query.userId || ''))
      && user.name.includes(String(query.userNm || '')));
    return { resultList: id && id !== 'info' ? members.find(user => user.userId === id) : list, user: currentUser };
  }
  if (path.startsWith('/mgnt/code')) {
    const codeId = path.split('/')[3];
    const options = PROJECT_ROLE_CODES.map((code, i) => ({
      codeId, code, codeNm: PROJECT_ROLE_LABEL_BY_CODE[code], codeOrder: i + 1, useYn: 'Y',
    }));
    return { resultList: options, codeManagement: options };
  }
  if (path === '/project/mapping') {
    const list = projects.map(p => ({ prjCd: p.pmsCode, prjNm: p.pmsName, userId: p.requesterId,
      rlBegDate: p.startDate, rlEndDate: p.endDate }));
    return { itbpiList: list, resultList: list };
  }
  if (path === '/project/create/infolist') {
    return { prjInfoList: creationRequests, paginationInfo: page(creationRequests, query).paginationInfo };
  }
  if (path === '/project/code/dept') {
    const languages = [{ codeDept1: 'TypeScript', codeDept2: '5', codeDept3: 'React', codeDept4: 'npm' }];
    return { ProjectsCodeList: query.dept1 === 'LANG' ? languages : [] };
  }
  if (path.endsWith('/members')) {
    const users = repositoryMembers(path.split('/')[2]);
    return { users, userList: users };
  }
}

function read(path: string, query: Query) {
  if (/^\/(projects|templates)(\/|$)/.test(path) || path === '/project/my') return projectData(path, query);
  if (path === '/game/api/v1/stats/daily') return dailyStats(query);
  if (path.startsWith('/api/v4/channels/')) return { id: path.split('/').pop(), name: 'mobile', display_name: 'Mobile Banking' };
  if (path.endsWith('/download')) return new Blob(['GitSOP demo report']);
  const result = gitData(path, query);
  if (typeof result === 'string' || result === undefined) return result;
  return { resultCode: 200, resultMessage: 'OK', result };
}

export function demoResponse(method: string, path: string, query: Query = {}, body?: unknown) {
  if (method !== 'get' && path.startsWith('/projects/')) {
    const result = editProjectData(method, path, body);
    if (result !== undefined) return structuredClone(result);
  }
  if ((method === 'put' || method === 'delete') && /^\/project\/\d+\/members$/.test(path)) {
    editRepositoryMembers(path.split('/')[2], method, body);
  }
  if (method === 'put' && /^\/git\/projects\/\d+$/.test(path)) {
    editRepositorySettings(path.split('/')[3], body);
  }
  if (method === 'put' && /^\/git\/projects\/\d+\/merge\/requests$/.test(path)) {
    editReview(Number(path.split('/')[3]), body);
  }
  if (method === 'post' && /^\/git\/merge\/requests\/\d+\/approver$/.test(path)) {
    editApprovers(Number(path.split('/')[4]), body);
  }
  if (method === 'post' && /^\/user\/activity\/\d+$/.test(path)) {
    const taskId = Number(path.split('/').at(-1));
    if (!projectData('/projects/tasks/' + taskId, {})) throw new Error('Invalid ticket');
    activities.unshift(addTicketComment(taskId, body));
  }
  if (method === 'post' && /^\/mngt\/sec\/\d+$/.test(path)) {
    saveScanComment(path.split('/')[3], query, body);
  }
  if (method === 'post' && /^\/git\/projects\/merge\/requests\/\d+\/close$/.test(path)) {
    const comment = (body as { comment?: string } | undefined)?.comment?.trim();
    if (comment) {
      addReviewComment({ mrInfoSeq: path.split('/')[5], reviewText: { type: 'Review comment', comment } });
    }
  }
  if (method === 'post' && path === '/git/projects/merge/review') addReviewComment(body);
  if (method === 'put' && /^\/git\/projects\/merge\/reviews\/\d+$/.test(path)) {
    editReviewComment(Number(path.split('/').at(-1)), body);
  }

  // Keep star changes in this demo session only, without mutating the repository records.
  if (method === 'post' && path === '/user/favorites' && body && typeof body === 'object' && 'projectId' in body) {
    const id = String(body.projectId);
    if (repositories.some(repo => repo.projectId === id)) favoriteIds.add(id);
  }
  if (method === 'delete' && path.startsWith('/user/favorites/')) favoriteIds.delete(path.split('/')[3]);
  if (method !== 'get' || path.includes('/trigger')) {
    return { resultCode: 200, resultMessage: 'OK', result: {} };
  }
  const data = read(path, query);
  if (data === undefined) throw new Error('Missing demo fixture: ' + path);
  return structuredClone(data);
}
