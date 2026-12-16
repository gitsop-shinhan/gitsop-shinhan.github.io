import { featured, libraryReviews } from './review-stories.ts';
import { date, pagedContent, type Query } from './common.ts';
import { currentUser, members } from './team.ts';

// Schedule offsets are calendar days relative to today in the viewer's timezone.
const today = new Date();
const day = (offset: number) => new Date(Date.UTC(
  today.getFullYear(), today.getMonth(), today.getDate() + offset,
)).toISOString().slice(0, 10);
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
  startDate: day(-35 + i * 4), endDate: day(42 + i * 5), createdAt: date(36), updatedAt: date(i),
  requesterId: currentUser.userId, members: projectMembers, templateId: 1,
  status: i === 3 ? 'PENDING' : 'APPROVED', useMattermost: false, linkedPms: false,
}));

type Phase = {
  milestoneId: number;
  name: string;
  start: number;
  end: number;
  tickets: [taskId: number, title: string, columnId: 1 | 2 | 3 | 4][];
};

// Keep IDs stable for links from activity, boards and merge requests.
const schedules: Record<number, Phase[]> = {
  1: [
    {
      milestoneId: 1, name: 'Mobile Home', start: -22, end: 5,
      tickets: [
        [8, 'Contributor setup', 4],
        [1, 'Map account shortcuts', 4],
        [2, 'Home widget order', 2],
        [6, 'Persist hidden balances', 2],
        [5, 'Check empty accounts', 1],
      ],
    },
    {
      milestoneId: 2, name: 'Transfer Review', start: -9, end: 13,
      tickets: [
        [11, 'Transfer summary', 4],
        [4, 'Shared buttons', 2],
        [3, 'Approval accessibility', 2],
        [10, 'Validate transfer limits', 2],
        [9, 'Test receipt sharing', 1],
      ],
    },
    {
      milestoneId: 3, name: 'Device Pilot', start: 10, end: 29,
      tickets: [
        [7, 'Run the iOS device matrix', 1],
        [12, 'Monitor Android rollout', 1],
      ],
    },
  ],
  2: [
    {
      milestoneId: 101, name: 'Navigation Audit', start: -29, end: -10,
      tickets: [
        [102, 'Inventory sidebar variants', 4],
        [112, 'Compact navigation study', 4],
      ],
    },
    {
      milestoneId: 102, name: 'Theme Tokens', start: -17, end: 7,
      tickets: [
        [103, 'Map legacy color aliases', 4],
        [113, 'Publish the neutral scale', 4],
        [104, 'Elevation colors', 2],
        [108, 'Verify dark theme contrast', 2],
      ],
    },
    {
      milestoneId: 103, name: 'Interactive Components', start: -6, end: 15,
      tickets: [
        [105, 'Dialog focus', 2],
        [106, 'Command palette cache', 2],
        [101, 'Notification filters', 2],
        [107, 'Audit keyboard shortcuts', 1],
      ],
    },
    {
      milestoneId: 104, name: 'Library Release', start: 8, end: 33,
      tickets: [
        [109, 'Document token migrations', 1],
        [110, 'Compare component snapshots', 1],
        [111, 'Publish the versioned package', 1],
      ],
    },
  ],
  3: [
    {
      milestoneId: 201, name: 'Event Ingestion', start: -24, end: 3,
      tickets: [
        [201, 'Define event contracts', 4],
        [202, 'Register source schemas', 4],
        [203, 'Backfill event partitions', 4],
        [204, 'Replay late events', 2],
      ],
    },
    {
      milestoneId: 202, name: 'Data Quality', start: -12, end: 10,
      tickets: [
        [205, 'Profile missing values', 4],
        [206, 'Deduplicate sessions', 2],
        [207, 'Reconcile daily totals', 2],
        [208, 'Tune freshness alerts', 1],
      ],
    },
    {
      milestoneId: 203, name: 'Service Metrics', start: -3, end: 19,
      tickets: [
        [209, 'Calculate latency percentiles', 2],
        [210, 'Chart service availability', 1],
        [211, 'Compare regional traffic', 1],
      ],
    },
    {
      milestoneId: 204, name: 'Report Delivery', start: 8, end: 26,
      tickets: [
        [212, 'Schedule weekly exports', 1],
        [213, 'Validate report totals', 1],
      ],
    },
    {
      milestoneId: 205, name: 'Warehouse Handover', start: 22, end: 41,
      tickets: [
        [214, 'Set retention windows', 1],
        [215, 'Rehearse partition recovery', 1],
      ],
    },
  ],
  4: [
    {
      milestoneId: 301, name: 'Sign-in Discovery', start: 1, end: 13,
      tickets: [
        [301, 'Map sign-in paths', 1],
        [302, 'Review recovery options', 1],
        [303, 'Prototype account selection', 1],
        [304, 'Review sign-in copy', 1],
      ],
    },
    {
      milestoneId: 302, name: 'Account Access', start: 12, end: 30,
      tickets: [
        [305, 'Build account selector', 1],
        [306, 'Support password autofill', 1],
        [307, 'Handle session expiry', 1],
        [308, 'Add recovery hints', 1],
      ],
    },
    {
      milestoneId: 303, name: 'Sign-in Validation', start: 29, end: 47,
      tickets: [
        [309, 'Check keyboard navigation', 1],
        [310, 'Verify mobile layouts', 1],
        [311, 'Test redirected sessions', 1],
        [312, 'Review localized messages', 1],
      ],
    },
  ],
};

const scheduleColumn = (start: number, end: number) => end < 0 ? 4 : start > 0 ? 1 : 2;

export function projectMilestones(pmsId: number) {
  return (schedules[pmsId] ?? []).map(({ milestoneId, name, start, end }) => ({
    pmsId, milestoneId, name, description: 'Track the schedule and progress for ' + name + '.',
    creatorUserId: currentUser.userId, statusColumnId: scheduleColumn(start, end),
    startDate: day(start), endDate: day(end), createdAt: date(35), updatedAt: date(Math.max(0, -end)),
  }));
}

const templates = ['Agile Sprint', 'Service Operations', 'New Project'].map((name, i) => ({
  templateId: i + 1, name, description: name + ' template',
}));

const linkedReviews = new Map([...featured, ...libraryReviews].map(story => [story.ticket, story]));
const teammates = members.filter(member => member !== currentUser);
export function projectTasks(pmsId: number) {
  return (schedules[pmsId] ?? []).flatMap(({ milestoneId, start, end, tickets }) => tickets.map(([taskId, title, columnId]) => {
    const i = (taskId % 100) - 1;
    const review = linkedReviews.get(taskId);
    const assignee = review ? members[review.author]
      : i % 2 ? currentUser : teammates[Math.floor(taskId / 2) % teammates.length];
    const statusColumnId = review ? (review.state === 'O' ? 3 : 4) : columnId;
    const updatedAt = date(Math.max(0, -end));
    return {
      pmsId, taskId, milestoneId,
      title: review?.title ?? title,
      description: review?.description.split('\n\n')[1] ?? title + '. Verify the changes and share the results with the team.',
      type: ['TASK', 'BUG', 'EPIC'][i % 3], priority: 'P' + (1 + i % 4), severity: 'S' + (1 + i % 3),
      statusColumnId, statusColumnName: columns[statusColumnId - 1].name, orderNo: i + 1,
      creatorUserId: members[1].userId, assigneeId: assignee.userId,
      createdAt: date(Math.max(15 + i, -start)), updatedAt, lastMovedAt: updatedAt,
      mrInfoSeq: review?.id ?? null,
    };
  }));
}

export function projectData(path: string, query: Query) {
  const [, resource, key, section, id] = path.split('/');
  if (resource === 'templates') {
    if (key) return templates.find(item => item.templateId === Number(key));
    const result = pagedContent(templates, query);
    return { ...result, content: result.items };
  }
  if (path === '/project/my') {
    const active = projects.filter(item => item.status === 'APPROVED');
    const myTasks = active.flatMap(item => projectTasks(item.pmsId))
      .filter(task => task.assigneeId === currentUser.userId && task.statusColumnId === 2);
    return { projectCount: active.length, taskCount: myTasks.length, tasks: myTasks };
  }
  if (!key) return projects.filter(p => !query.status || p.status === query.status);
  if (key === 'check-pms-code') return { exists: false, available: true };
  const pmsId = key === 'tasks' ? Math.floor(Number(section) / 100) + 1 : Number(key);
  const project = projects.find(item => item.pmsId === pmsId);
  const withProject = <T extends object>(item: T) => ({ ...item, pmsId });
  if (section === 'columns') return columns.map(withProject);
  if (section === 'members') return projectMembers.map(withProject);
  if (section === 'milestones') {
    const list = projectMilestones(pmsId);
    return id ? list.find(item => item.milestoneId === Number(id)) : list;
  }
  if (section === 'tasks' || key === 'tasks') {
    const taskId = key === 'tasks' ? section : id;
    const list = projectTasks(pmsId).filter(task => taskId !== 'my' || task.assigneeId === currentUser.userId);
    if (taskId && taskId !== 'my') return list.find(item => item.taskId === Number(taskId));
    return list.filter(item => !query.milestoneId || item.milestoneId === Number(query.milestoneId));
  }
  return project;
}
