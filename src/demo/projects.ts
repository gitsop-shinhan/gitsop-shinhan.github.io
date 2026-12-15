import { date, pagedContent, type Query } from './common.ts';
import { currentUser, members } from './team.ts';

const day = (offset: number) => date(offset).slice(0, 10);
const columns = ['To Do', 'In Progress', 'In Review', 'Done'].map((name, i) => ({
  name, columnId: i + 1, orderNo: i + 1, columnType: ['OPEN', 'NORMAL', 'NORMAL', 'CLOSED'][i],
  createdAt: date(35), updatedAt: date(2),
}));

const projectMembers = members.map(member => ({
  ...member, role: member.userRoleCodeNm, createdAt: date(35),
}));

export const projects = [
  ['Mobile Banking Redesign', 'MOBILE', 'Improve the mobile home screen and simplify transfers.'],
  ['GitSOP Design System', 'DESIGN', 'Maintain shared components and design tokens.'],
  ['Data Platform', 'DATA', 'Build dashboards for service metrics and analytics.'],
  ['Sign-in Redesign', 'AUTH', 'Simplify the sign-in experience.'],
].map(([pmsName, pmsCode, description], i) => ({
  pmsId: i + 1, pmsName, pmsCode, description, title: pmsName, content: description,
  startDate: day(35 - i * 4), endDate: day(-42 - i * 5), createdAt: date(36), updatedAt: date(i),
  requesterId: currentUser.userId, members: projectMembers, templateId: 1,
  status: i === 3 ? 'PENDING' : 'APPROVED', useMattermost: false, linkedPms: false,
}));

export const milestones = ['Planning and Design', 'Core Development', 'Integration Testing and Release'].map((name, i) => ({
  name, description: 'Track the schedule and progress for ' + name + '.',
  milestoneId: i + 1, creatorUserId: currentUser.userId, statusColumnId: [4, 2, 1][i],
  startDate: day(35 - i * 24), endDate: day(12 - i * 24), createdAt: date(35), updatedAt: date(i),
}));

const taskNames = [
  'Add filters to recent activity', 'Reorder home screen widgets', 'Review accessibility in notification settings', 'Adjust dark mode colors',
  'Add an empty state to the detail page', 'Improve search result ranking', 'Reduce list loading times', 'Update shared component documentation',
  'Review translations', 'Validate form fields', 'Test on different mobile screen sizes', 'Map the user journey',
];

export const tasks = taskNames.map((title, i) => ({
  taskId: i + 1, title, description: title + '. Verify the changes and share the results with the team.',
  type: ['TASK', 'BUG', 'EPIC'][i % 3], priority: 'P' + (1 + i % 4), severity: 'S' + (1 + i % 3),
  statusColumnId: 1 + i % 4, orderNo: i + 1, milestoneId: [2, 2, 3, 1][i % 4],
  creatorUserId: members[1].userId, assigneeId: members[i % 2 ? 0 : 1 + i % 5].userId,
  createdAt: date(15 + i), updatedAt: date(i), lastMovedAt: date(i), mrInfoSeq: i < 6 ? 101 + i : null,
}));

const templates = ['Agile Sprint', 'Service Operations', 'New Project'].map((name, i) => ({
  templateId: i + 1, name, description: name + ' template',
}));

// Each project owns a distinct range of ticket and milestone IDs.
export const projectIdOffset = (pmsId: number) => (pmsId - 1) * 100;

export function projectData(path: string, query: Query) {
  const [, resource, key, section, id] = path.split('/');
  if (resource === 'templates') {
    if (key) return templates.find(item => item.templateId === Number(key));
    const result = pagedContent(templates, query);
    return { ...result, content: result.items };
  }
  const myTasks = tasks.filter(task => task.assigneeId === currentUser.userId);
  if (path === '/project/my') {
    return { projectCount: 3, taskCount: myTasks.length, tasks: myTasks.map(task => ({ ...task, pmsId: 1 })) };
  }
  if (!key) return projects.filter(p => !query.status || p.status === query.status);
  if (key === 'check-pms-code') return { exists: false, available: true };
  const pmsId = key === 'tasks' ? Math.floor(Number(section) / 100) + 1 : Number(key);
  const offset = projectIdOffset(pmsId);
  const project = projects.find(item => item.pmsId === pmsId);
  const withProject = <T extends object>(item: T) => ({ ...item, pmsId });
  if (section === 'columns') return columns.map(withProject);
  if (section === 'members') return projectMembers.map(withProject);
  if (section === 'milestones') {
    const list = milestones.map(item => ({ ...withProject(item), milestoneId: offset + item.milestoneId }));
    return id ? list.find(item => item.milestoneId === Number(id)) : list;
  }
  if (section === 'tasks' || key === 'tasks') {
    const taskId = key === 'tasks' ? section : id;
    const list = (taskId === 'my' ? myTasks : tasks).map(item => ({
      ...withProject(item), taskId: offset + item.taskId, milestoneId: offset + item.milestoneId,
      title: offset ? project?.pmsName + ' · ' + item.title : item.title,
      mrInfoSeq: offset ? null : item.mrInfoSeq,
    }));
    if (taskId && taskId !== 'my') return list.find(item => item.taskId === Number(taskId));
    return list.filter(item => !query.milestoneId || item.milestoneId === Number(query.milestoneId));
  }
  return project;
}
