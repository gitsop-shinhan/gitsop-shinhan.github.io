import { featured, libraryReviews } from './review-stories.ts';
import { date, pagedContent, type Query } from './common.ts';
import { ticketCommentEvents } from './ticket-comments.ts';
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
  requesterId: currentUser.userId, members: [...projectMembers], templateId: 1,
  status: i === 3 ? 'PENDING' : 'APPROVED', useMattermost: false, linkedPms: false,
}));

type Phase = {
  milestoneId: number;
  name: string;
  start: number;
  end: number;
  tickets: [taskId: number, title: string, columnId: 1 | 2 | 3 | 4, collaborators?: number[]][];
};

// Keep IDs stable for links from activity, boards and merge requests.
const schedules: Record<number, Phase[]> = {
  1: [
    {
      milestoneId: 1, name: 'Mobile Home', start: -22, end: 5,
      tickets: [
        [8, 'Contributor setup', 4],
        [1, 'Map account shortcuts', 4, [3]],
        [2, 'Home widget order', 2, [1, 6]],
        [6, 'Persist hidden balances', 2, [2]],
        [5, 'Check empty accounts', 1],
      ],
    },
    {
      milestoneId: 2, name: 'Transfer Review', start: -9, end: 13,
      tickets: [
        [11, 'Transfer summary', 4, [6]],
        [4, 'Shared buttons', 2, [4]],
        [3, 'Approval accessibility', 2, [5, 8]],
        [10, 'Validate transfer limits', 2, [4, 1]],
        [9, 'Test receipt sharing', 1, [3]],
      ],
    },
    {
      milestoneId: 3, name: 'Device Pilot', start: 10, end: 29,
      tickets: [
        [7, 'Run the iOS device matrix', 1, [6, 8, 5]],
        [12, 'Monitor Android rollout', 1],
      ],
    },
  ],
  2: [
    {
      milestoneId: 101, name: 'Navigation Audit', start: -29, end: -10,
      tickets: [
        [102, 'Inventory sidebar variants', 4, [2]],
        [112, 'Compact navigation study', 4],
        [118, 'Fix active links on nested routes', 4, [2, 6]],
        [119, 'Label collapsed navigation icons', 4, [8]],
        [120, 'Document sidebar breakpoints', 4],
        [121, 'Restore expanded menus on return', 4, [3]],
      ],
    },
    {
      milestoneId: 102, name: 'Theme Tokens', start: -17, end: 7,
      tickets: [
        [103, 'Map legacy color aliases', 4, [5, 8]],
        [113, 'Publish the neutral scale', 4, [6]],
        [116, 'Fix disabled button colors in dark mode', 4, [7]],
        [117, 'Define focus ring tokens', 4, [4, 8]],
        [104, 'Elevation colors', 2, [7]],
        [108, 'Verify dark theme contrast', 2, [4, 7]],
        [123, 'Define status colors for both themes', 3, [3, 8]],
      ],
    },
    {
      milestoneId: 103, name: 'Interactive Components', start: -6, end: 15,
      tickets: [
        [105, 'Dialog focus', 2, [3]],
        [106, 'Command palette cache', 2, [3, 2, 5]],
        [101, 'Notification filters', 2, [4, 1]],
        [114, 'Standardize badge spacing', 4],
        [115, 'Add arrow key navigation to tabs', 4, [5]],
        [122, 'Keep tooltips inside the viewport', 3, [7]],
        [124, 'Announce validation errors in forms', 3, [1, 5]],
        [107, 'Audit keyboard shortcuts', 1, [5]],
      ],
    },
    {
      milestoneId: 104, name: 'Library Release', start: 8, end: 33,
      tickets: [
        [109, 'Document token migrations', 1],
        [110, 'Compare component snapshots', 1, [2]],
        [111, 'Publish the versioned package', 1],
      ],
    },
  ],
  3: [
    {
      milestoneId: 201, name: 'Event Ingestion', start: -24, end: 3,
      tickets: [
        [201, 'Define event contracts', 4, [1, 2]],
        [202, 'Register source schemas', 4, [6]],
        [203, 'Backfill event partitions', 4, [2, 4]],
        [204, 'Replay late events', 2, [5]],
      ],
    },
    {
      milestoneId: 202, name: 'Data Quality', start: -12, end: 10,
      tickets: [
        [205, 'Profile missing values', 4],
        [206, 'Deduplicate sessions', 2, [1, 6, 8]],
        [207, 'Reconcile daily totals', 2, [3, 2]],
        [208, 'Tune freshness alerts', 1, [7]],
      ],
    },
    {
      milestoneId: 203, name: 'Service Metrics', start: -3, end: 19,
      tickets: [
        [209, 'Calculate latency percentiles', 2, [4, 2]],
        [210, 'Chart service availability', 1, [8]],
        [211, 'Compare regional traffic', 1],
      ],
    },
    {
      milestoneId: 204, name: 'Report Delivery', start: 8, end: 26,
      tickets: [
        [212, 'Schedule weekly exports', 1],
        [213, 'Validate report totals', 1, [5]],
      ],
    },
    {
      milestoneId: 205, name: 'Warehouse Handover', start: 22, end: 41,
      tickets: [
        [214, 'Set retention windows', 1],
        [215, 'Rehearse partition recovery', 1, [6, 7]],
      ],
    },
  ],
  4: [
    {
      milestoneId: 301, name: 'Sign-in Discovery', start: 1, end: 13,
      tickets: [
        [301, 'Map sign-in paths', 1, [1]],
        [302, 'Review recovery options', 1, [3]],
        [303, 'Prototype account selection', 1, [1, 5]],
        [304, 'Review sign-in copy', 1],
      ],
    },
    {
      milestoneId: 302, name: 'Account Access', start: 12, end: 30,
      tickets: [
        [305, 'Build account selector', 1, [4]],
        [306, 'Support password autofill', 1, [2]],
        [307, 'Handle session expiry', 1, [3, 4]],
        [308, 'Add recovery hints', 1],
      ],
    },
    {
      milestoneId: 303, name: 'Sign-in Validation', start: 29, end: 47,
      tickets: [
        [309, 'Check keyboard navigation', 1, [7]],
        [310, 'Verify mobile layouts', 1, [5, 8]],
        [311, 'Test redirected sessions', 1],
        [312, 'Review localized messages', 1, [6]],
      ],
    },
  ],
};

const scheduleColumn = (start: number, end: number) => end < 0 ? 4 : start > 0 ? 1 : 2;

function seedMilestones(pmsId: number) {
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
const ticketDescriptions: Record<number, string> = {
  2: [
    '### Home layout checks',
    '- Move `Spending` above `Accounts` and refresh the page.',
    '- Add `Quick transfer` without shifting saved widgets.',
    '- Choose `Reset layout` to restore the default order.',
  ].join('\n'),
  10: [
    '### Transfer limit checks',
    '- Test an amount exactly equal to the `dailyLimit`.',
    '- Check the remaining balance after a `pending` transfer.',
    '- Preserve the recipient when the user edits the `amount`.',
  ].join('\n'),
  101: [
    '### Notification history',
    '- Switch between `All`, `Unread` and `Mentions`.',
    '- Open a thread and use `Back` to return to the same position.',
    '- Open the filtered URL in a new tab and check the `filter` value.',
  ].join('\n'),
  107: [
    '### Keyboard shortcuts',
    '- Press `/` to open search from the board.',
    '- Check that `Tab` and `Shift+Tab` stay inside the dialog.',
    '- Press `Esc` to return focus to the original ticket.',
  ].join('\n'),
  206: [
    '### Session matching rules',
    '- Group events by `source_id` and `session_id`.',
    '- Keep the first `session_start` after a reconnect.',
    '- Reconcile the pilot sample of `51` events against `48` visits.',
  ].join('\n'),
  208: [
    '### Alert thresholds',
    '- Measure the delay since the last `completed` import.',
    '- Notify the on-call team after two missed `hourly` runs.',
    '- Clear the alert when the next `partition` arrives.',
  ].join('\n'),
};

function seedTasks(pmsId: number) {
  return (schedules[pmsId] ?? []).flatMap(({ milestoneId, start, end, tickets }) => tickets.map(([taskId, title, columnId, collaborators = []]) => {
    const i = (taskId % 100) - 1;
    const review = linkedReviews.get(taskId);
    const assignee = review ? members[review.author]
      : i % 2 ? currentUser : teammates[Math.floor(taskId / 2) % teammates.length];
    const assigneeIds = new Set([assignee.userId, ...collaborators.map(index => members[index].userId)]);
    const statusColumnId = review ? (review.state === 'O' ? 3 : 4) : columnId;
    const updatedAt = date(Math.max(0, -end));
    return {
      pmsId, taskId, milestoneId,
      title: review?.title ?? title,
      description: ticketDescriptions[taskId] ?? review?.description.split('\n\n')[1]
        ?? title + '. Verify the changes and share the results with the team.',
      type: ['TASK', 'BUG', 'EPIC'][i % 3], priority: 'P' + (1 + i % 4), severity: 'S' + (1 + i % 3),
      statusColumnId, orderNo: i + 1,
      creatorUserId: members[1].userId, assigneeId: [...assigneeIds].join(','),
      createdAt: date(Math.min(35, Math.max(15 + i, -start))), updatedAt, lastMovedAt: updatedAt,
      mrInfoSeq: review?.id ?? null,
    };
  }));
}

// Each tab shares these records across routes. Reloading rebuilds them from the demo schedules.
const boards = new Map(projects.map(({ pmsId }) => [pmsId, {
  columns: columns.map(column => ({ ...column, pmsId })),
  milestones: seedMilestones(pmsId),
  tasks: seedTasks(pmsId),
}]));

export function projectMilestones(pmsId: number) {
  return boards.get(pmsId)?.milestones ?? [];
}

export function findProjectTask(taskId: number, pmsId?: number) {
  if (pmsId !== undefined) return boards.get(pmsId)?.tasks.find(item => item.taskId === taskId);
  for (const board of boards.values()) {
    const task = board.tasks.find(item => item.taskId === taskId);
    if (task) return task;
  }
}

type ProjectTask = ReturnType<typeof seedTasks>[number];

function taskDetails(task: ProjectTask) {
  const board = boards.get(task.pmsId);
  return {
    ...task,
    statusColumnName: board?.columns.find(column => column.columnId === task.statusColumnId)?.name,
    commentCount: ticketCommentEvents(task.taskId).length,
  };
}

export function projectTasks(pmsId: number, matches?: (task: ProjectTask) => boolean) {
  const tasks = boards.get(pmsId)?.tasks ?? [];
  return (matches ? tasks.filter(matches) : tasks).map(taskDetails);
}

// Partial updates omit untouched fields. Empty strings and null explicitly clear a value.
function updateRecord<T extends { updatedAt: string }>(record: T | undefined, body: unknown, fields: (keyof T)[]) {
  if (!record || !body || typeof body !== 'object') throw new Error('Invalid project edit');
  const changes = body as Partial<T>;
  for (const field of fields) {
    const value = changes[field];
    if (value !== undefined) record[field] = value;
  }
  record.updatedAt = date();
  return record;
}

export function editProjectData(method: string, path: string, body: unknown) {
  const [, , key, section, id, action] = path.split('/');
  const pmsId = Number(key);
  const project = projects.find(item => item.pmsId === pmsId);
  const board = boards.get(pmsId);
  if (!project || !board) throw new Error('Unknown project');

  if (!section && method === 'put') {
    return updateRecord(project, body, ['title', 'content', 'pmsName', 'pmsCode', 'description',
      'startDate', 'endDate', 'linkedPms', 'useMattermost', 'templateId']);
  }
  if (section === 'members') {
    const ids = new Set(project.members.map(member => member.userId));
    if (method === 'delete') ids.delete(decodeURIComponent(id));
    if (method === 'post' && Array.isArray(body)) {
      for (const member of body) ids.add(member.userId);
    }
    project.members = projectMembers.filter(member => ids.has(member.userId));
    return project.members;
  }
  if (section === 'columns' && method === 'delete') {
    const columnId = Number(id);
    const column = board.columns.find(item => item.columnId === columnId);
    if (!column || column.columnType !== 'NORMAL') throw new Error('Invalid board column');
    if (board.tasks.some(task => task.statusColumnId === columnId)) {
      throw new Error('Move or delete the tickets in this column first.');
    }
    board.columns = board.columns
      .filter(item => item.columnId !== columnId)
      .map((item, index) => ({ ...item, orderNo: index + 1 }));
    return {};
  }
  if (section === 'columns' && method === 'put') {
    if (id === 'reorder' && Array.isArray(body)) {
      for (const column of board.columns) column.orderNo = body.indexOf(column.columnId) + 1;
      return board.columns.sort((a, b) => a.orderNo - b.orderNo);
    }
    return updateRecord(board.columns.find(column => column.columnId === Number(id)), body, ['name', 'orderNo']);
  }
  if (section === 'milestones' && method === 'put') {
    return updateRecord(board.milestones.find(item => item.milestoneId === Number(id)), body,
      ['name', 'description', 'startDate', 'endDate', 'statusColumnId']);
  }
  if (section === 'tasks' && (method === 'put' || action === 'move')) {
    const task = board.tasks.find(item => item.taskId === Number(id));
    if (!task) throw new Error('Unknown ticket');
    const move = body as { toColumnId?: number; orderNo?: number };
    const changes = action === 'move' ? { statusColumnId: move.toColumnId, orderNo: move.orderNo } : body;
    const previousColumn = task.statusColumnId;
    updateRecord(task, changes, ['title', 'description', 'type', 'priority', 'assigneeId',
      'milestoneId', 'statusColumnId', 'orderNo', 'lastMovedAt']);
    if (action === 'move' || previousColumn !== task.statusColumnId) task.lastMovedAt = task.updatedAt;
    return taskDetails(task);
  }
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
    const myTasks = active.flatMap(item => projectTasks(item.pmsId, task =>
      task.statusColumnId === 2 && task.assigneeId.split(',').includes(currentUser.userId)));
    return { projectCount: active.length, taskCount: myTasks.length, tasks: myTasks };
  }
  if (!key) return projects.filter(p => !query.status || p.status === query.status);
  if (key === 'check-pms-code') return { exists: false, available: true };
  const pmsId = key === 'tasks' ? Math.floor(Number(section) / 100) + 1 : Number(key);
  const project = projects.find(item => item.pmsId === pmsId);
  if (section === 'columns') return boards.get(pmsId)?.columns ?? [];
  if (section === 'members') return project?.members.map(member => ({ ...member, pmsId })) ?? [];
  if (section === 'milestones') {
    const list = projectMilestones(pmsId);
    return id ? list.find(item => item.milestoneId === Number(id)) : list;
  }
  if (section === 'tasks' || key === 'tasks') {
    const taskId = key === 'tasks' ? section : id;
    if (taskId && taskId !== 'my') {
      const task = findProjectTask(Number(taskId), pmsId);
      return task && taskDetails(task);
    }
    return projectTasks(pmsId, task =>
      (!query.milestoneId || task.milestoneId === Number(query.milestoneId))
      && (taskId !== 'my' || task.assigneeId.split(',').includes(currentUser.userId)));
  }
  return project;
}
